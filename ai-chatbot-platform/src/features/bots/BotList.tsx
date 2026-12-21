import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { deleteBot, getBots } from "../../services/botService";
import type { Bot as BotType } from "../../types";

export default function BotList() {
  const { user } = useAuth();
  const [bots, setBots] = useState<BotType[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    if (!user) return;
    setBots(await getBots(user.uid));
    setLoading(false);
  }

  useEffect(() => { void refresh().catch(console.error); }, [user]);

  async function remove(id: string) {
    if (!user || !window.confirm("Delete this bot? Its chats will also need to be cleaned up.")) return;
    await deleteBot(user.uid, id);
    await refresh();
  }

  return <div className="page">
    <header className="page-header"><div><p className="eyebrow">WORKSPACE</p><h1>My AI bots</h1><p className="muted">Create and manage your personal assistants.</p></div><Link className="primary-button button-link" to="/create-bot"><Plus size={17}/> Create bot</Link></header>
    {loading ? <p className="muted">Loading…</p> : bots.length === 0 ? <div className="empty-state"><Bot/><h3>No bots yet</h3><p>Create your first assistant.</p></div> :
      <div className="bot-grid">{bots.map(bot => <article className="bot-card" key={bot.id}><Link to={`/bots/${bot.id}`} className="bot-card-main"><span className="bot-icon"><Bot/></span><h3>{bot.name}</h3><p>{bot.description}</p><span className="model-tag">{bot.provider} · {bot.model}</span></Link><button className="icon-button danger" title="Delete bot" onClick={() => void remove(bot.id)}><Trash2 size={16}/></button></article>)}</div>}
  </div>;
}
