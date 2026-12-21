import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import type { Chat, ChatMessage } from "../types";

interface SendMessageInput {
  botId: string;
  chatId: string;
  text: string;
}

interface SendMessageOutput {
  reply: string;
  model: string;
}

export async function createChat(uid: string, botId: string, title = "New conversation") {
  return addDoc(
    collection(db, "users", uid, "bots", botId, "chats"),
    { title, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
  );
}

export async function getChats(uid: string, botId: string): Promise<Chat[]> {
  const chatsRef = collection(db, "users", uid, "bots", botId, "chats");
  const snapshot = await getDocs(query(chatsRef, orderBy("updatedAt", "desc")));
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...(item.data() as Omit<Chat, "id">),
  }));
}

export async function getMessages(
  uid: string,
  botId: string,
  chatId: string,
): Promise<ChatMessage[]> {
  const messagesRef = collection(
    db, "users", uid, "bots", botId, "chats", chatId, "messages",
  );
  const snapshot = await getDocs(query(messagesRef, orderBy("createdAt", "asc")));
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...(item.data() as Omit<ChatMessage, "id">),
  }));
}

export async function sendChatMessage(input: SendMessageInput) {
  const callable = httpsCallable<SendMessageInput, SendMessageOutput>(
    functions,
    "sendChatMessage",
  );
  const result = await callable(input);
  return result.data;
}
