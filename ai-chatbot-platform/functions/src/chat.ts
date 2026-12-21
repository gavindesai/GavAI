import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getProvider } from "./providers/index.js";
import type { ProviderName, AIMessage } from "./providers/types.js";

initializeApp();
const db = getFirestore();

const openaiKey = defineSecret("OPENAI_API_KEY");
const anthropicKey = defineSecret("ANTHROPIC_API_KEY");

// Keep this allowlist under your control. Replace example IDs with
// exact model IDs enabled for the API projects you have configured.
const ALLOWED_MODELS: Record<ProviderName, string[]> = {
  openai: ["gpt-4.1-mini", "gpt-4.1"],
  anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-latest"],
};

export const sendChatMessage = onCall(
  {
    region: "us-east1",
    secrets: [openaiKey, anthropicKey],
    enforceAppCheck: true,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in to use chat.");
    }

    const uid = request.auth.uid;
    const data = request.data as { botId?: unknown; chatId?: unknown; text?: unknown };

    if (
      typeof data.botId !== "string" ||
      typeof data.chatId !== "string" ||
      typeof data.text !== "string" ||
      !data.text.trim() ||
      data.text.length > 10000
    ) {
      throw new HttpsError("invalid-argument", "Invalid chat request.");
    }

    const botRef = db.collection("users").doc(uid).collection("bots").doc(data.botId);
    const chatRef = botRef.collection("chats").doc(data.chatId);
    const [botSnapshot, chatSnapshot] = await Promise.all([botRef.get(), chatRef.get()]);

    if (!botSnapshot.exists || !chatSnapshot.exists) {
      throw new HttpsError("not-found", "Bot or chat not found.");
    }

    const bot = botSnapshot.data()!;
    const providerName = bot.provider as ProviderName;

    if (
      !(providerName in ALLOWED_MODELS) ||
      typeof bot.model !== "string" ||
      !ALLOWED_MODELS[providerName]?.includes(bot.model)
    ) {
      throw new HttpsError("failed-precondition", "This provider/model is not enabled.");
    }

    if (typeof bot.systemPrompt !== "string" || bot.systemPrompt.length > 12000) {
      throw new HttpsError("failed-precondition", "Bot instructions are invalid.");
    }

    const messagesRef = chatRef.collection("messages");
    const userMessage = data.text.trim();

    // Add the user message, then construct bounded recent context.
    await messagesRef.add({
      role: "user",
      content: userMessage,
      createdAt: FieldValue.serverTimestamp(),
    });

    const history = await messagesRef.orderBy("createdAt", "desc").limit(20).get();
    const messages: AIMessage[] = history.docs
      .reverse()
      .map((snapshot) => snapshot.data())
      .filter((item) =>
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
      )
      .map((item) => ({
        role: item.role as AIMessage["role"],
        content: item.content as string,
      }));

    try {
      const provider = getProvider(providerName, {
        openai: openaiKey.value(),
        anthropic: anthropicKey.value(),
      });

      const result = await provider.generate({
        model: bot.model,
        systemPrompt: bot.systemPrompt,
        messages,
      });

      await messagesRef.add({
        role: "assistant",
        content: result.content,
        model: result.model,
        createdAt: FieldValue.serverTimestamp(),
      });

      await chatRef.update({ updatedAt: FieldValue.serverTimestamp() });

      return { reply: result.content, model: result.model };
    } catch (error) {
      console.error("Provider request failed", error);
      throw new HttpsError("internal", "The AI provider could not complete the request.");
    }
  },
);
