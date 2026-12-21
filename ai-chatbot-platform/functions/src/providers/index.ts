import { OpenAIProvider } from "./openai.js";
import { AnthropicProvider } from "./anthropic.js";
import type { AIProvider, ProviderName } from "./types.js";

export function getProvider(
  provider: ProviderName,
  keys: { openai: string; anthropic: string },
): AIProvider {
  switch (provider) {
    case "openai":
      if (!keys.openai) throw new Error("OpenAI secret is not configured.");
      return new OpenAIProvider(keys.openai);
    case "anthropic":
      if (!keys.anthropic) throw new Error("Anthropic secret is not configured.");
      return new AnthropicProvider(keys.anthropic);
    default:
      throw new Error("Unsupported provider.");
  }
}
