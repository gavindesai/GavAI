import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createBot } from "../../services/botService";
import { useAuth } from "../auth/AuthProvider";
import type { ProviderName } from "../../types";

const MODEL_OPTIONS: Record<ProviderName, string[]> = {
  openai: ["gpt-4.1-mini", "gpt-4.1"],
  anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-latest"],
};

export default function BotBuilder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful, clear, and friendly AI assistant.");
  const [provider, setProvider] = useState<ProviderName>("openai");
  const [model, setModel] = useState(MODEL_OPTIONS.openai[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

async function submit(event: FormEvent) {
  event.preventDefault();

  if (!user) return;

  setSaving(true);
  setError("");

  try {
    console.log("Current Firebase UID:", user.uid);

await createBot(user.uid, {
  name,
  description,
  systemPrompt,
  provider,
  model
});
    });

    navigate("/bots");

  } catch (err) {
    console.error("Bot creation failed:", err);

    setError(
      err instanceof Error
        ? err.message
        : "Unknown error while creating bot."
    );

  } finally {
    setSaving(false);
  }
}


  return (
    <div className="page narrow-page">
      <p className="eyebrow">BOT BUILDER</p><h1>Create an AI bot</h1>
      <p className="muted">Give your assistant a purpose, personality, and model.</p>
      <form className="form-card" onSubmit={submit}>
        <label>Bot name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Research Assistant" required maxLength={60} /></label>
        <label>Description<input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will this bot help with?" maxLength={160} /></label>
        <label>System instructions<textarea value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} rows={6} required maxLength={12000} /></label>
        <div className="form-row">
          <label>Provider<select value={provider} onChange={(e) => { const next = e.target.value as ProviderName; setProvider(next); setModel(MODEL_OPTIONS[next][0]); }}><option value="openai">OpenAI</option><option value="anthropic">Anthropic</option></select></label>
          <label>Model<select value={model} onChange={(e) => setModel(e.target.value)}>{MODEL_OPTIONS[provider].map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
        <p className="hint">The backend must allow the selected model ID before the bot can generate responses.</p>
        {error && <p className="error">{error}</p>}
        <button className="primary-button" disabled={saving}>{saving ? "Creating…" : "Create bot"}</button>
      </form>
    </div>
  );
}
