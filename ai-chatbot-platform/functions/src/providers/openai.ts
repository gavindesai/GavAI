import OpenAI from "openai";
import type { AIProvider, AIRequest, AIResponse } from "./types.js";

export class OpenAIProvider implements AIProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const response = await this.client.responses.create({
      model: request.model,
      instructions: request.systemPrompt,
      input: request.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    });

    return {
      content: response.output_text || "",
      model: request.model,
    };
  }
}
