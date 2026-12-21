export type ProviderName = "openai" | "anthropic";
export type MessageRole = "user" | "assistant";

export interface AIMessage {
  role: MessageRole;
  content: string;
}

export interface AIRequest {
  model: string;
  systemPrompt: string;
  messages: AIMessage[];
}

export interface AIResponse {
  content: string;
  model: string;
}

export interface AIProvider {
  generate(request: AIRequest): Promise<AIResponse>;
}
