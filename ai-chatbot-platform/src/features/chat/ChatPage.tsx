import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Send, Plus, Bot } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { getBots } from "../../services/botService";
import { createChat, getChats, getMessages, sendChatMessage } from "../../services/chatService";
import type { Bot as BotType, Chat, ChatMessage } from "../../types";

export default function ChatPage() {
  const { botId = "" } = useParams();
  const { user } = useAuth();
  const [bot, setBot] = useState<BotType | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatId, setChatId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function loadChats(uid: string) {
    const result = await getChats(uid, botId);
    setChats(result);
    if (result.length && !chatId) setChatId(result[0].id);
  }

  useEffect(() => {
    if (!user || !botId) return;
    getBots(user.uid).then(items => {
      const found = items.find(item => item.id === botId) ?? null;
      setBot(found);
      if (found) void loadChats(user.uid);
    }).catch(console.error);
  }, [user, botId]);

  useEffect(() => {
    if (!user || !chatId) { setMessages([]); return; }
    getMessages(user.uid, botId, chatId).then(setMessages).catch(console.error);
  }, [user, botId, chatId]);

  async function newChat() {
    if (!user) return;
    const ref = await createChat(user.uid, botId);
    setChatId(ref.id);
    setChats(await getChats(user.uid, botId));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user || !chatId || !input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    setError("");
    setMessages(current => [...current, { id: crypto.randomUUID(), role: "user", content: text }]);
    try {
      const result = await sendChatMessage({ botId, chatId, text });
      setMessages(current => [...current, { id: crypto.randomUUID(), role: "assistant", content: result.reply, model: result.model }]);
      setChats(await getChats(user.uid, botId));
    } catch {
      setError("Message failed. Check your function deployment, model configuration, and usage limits.");
    } finally {
      setSending(false);
    }
  }

  if (!bot) return <div className="page"><p className="muted">Loading bot or bot not found…</p></div>;

  return <div className="chat-page">
    <header className="chat-header"><div className="bot-icon"><Bot/></div><div><h2>{bot.name}</h2><p>{bot.provider} · {bot.model}</p></div><button className="secondary-button compact" onClick={() => void newChat()}><Plus size={16}/> New chat</button></header>
    <div className="chat-body">
      <aside className="chat-history"><p className="eyebrow">HISTORY</p>{chats.map(chat => <button key={chat.id} className={`history-item ${chat.id === chatId ? "active" : ""}`} onClick={() => setChatId(chat.id)}>{chat.title}</button>)}{chats.length === 0 && <p className="muted small">No conversations yet.</p>}</aside>
      <section className="chat-main">
        <div className="messages">
          {!chatId ? <div className="empty-state"><h3>Start a conversation</h3><p>Send your first message to {bot.name}.</p><button className="primary-button" onClick={() => void newChat()}>Start chat</button></div> :
            messages.map(message => <div className={`message-row ${message.role}`} key={message.id}><div className="message-bubble"><span>{message.role === "user" ? "You" : bot.name}</span><p>{message.content}</p></div></div>)}
          {sending && <div className="message-row assistant"><div className="message-bubble"><span>{bot.name}</span><p>Thinking…</p></div></div>}
          {error && <p className="error">{error}</p>}
        </div>
        <form className="chat-composer" onSubmit={submit}><input value={input} onChange={e => setInput(e.target.value)} placeholder="Message your assistant…" disabled={sending || !chatId}/><button className="primary-button send-button" disabled={sending || !chatId || !input.trim()} aria-label="Send"><Send size={17}/></button></form>
      </section>
    </div>
  </div>;
}
