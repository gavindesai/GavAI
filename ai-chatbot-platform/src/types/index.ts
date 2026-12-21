export type ProviderName = "openai" | "anthropic";

export interface Bot {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  provider: ProviderName;
  model: string;
  createdAt?: unknown;
}

export interface Chat {
  id: string;
  title: string;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  createdAt?: unknown;
}
