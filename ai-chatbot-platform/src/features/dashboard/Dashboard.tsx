import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, MessageSquare, Plus, ArrowUpRight } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { getBots } from "../../services/botService";
import type { Bot as BotType } from "../../types";

export default function Dashboard() {
  const { user } = useAuth();
  const [bots, setBots] = useState<BotType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getBots(user.uid).then(setBots).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="page">
      <header className="page-header">
        <div><p className="eyebrow">YOUR WORKSPACE</p><h1>Dashboard</h1><p className="muted">Welcome back{user?.displayName ? `, ${user.displayName}` : ""}. Here's your AI workspace.</p></div>
        <Link className="primary-button button-link" to="/create-bot"><Plus size={17} /> Create bot</Link>
      </header>
      <section className="stats-grid">
        <div className="stat-card"><span className="stat-icon purple"><Bot /></span><div><strong>{bots.length}</strong><span>AI bots</span></div></div>
        <div className="stat-card"><span className="stat-icon teal"><MessageSquare /></span><div><strong>—</strong><span>Conversations</span></div></div>
      </section>
      <div className="section-heading"><div><h2>Your AI assistants</h2><p className="muted">Bots you've created for different tasks.</p></div><Link to="/bots" className="text-link">View all <ArrowUpRight size={15} /></Link></div>
      {loading ? <div className="empty-state">Loading your bots…</div> : bots.length === 0 ? (
        <div className="empty-state"><span className="empty-icon"><Bot size={25} /></span><h3>Your workspace is ready</h3><p>Create your first AI bot to get started.</p><Link className="primary-button button-link" to="/create-bot"><Plus size={16} /> Create your first bot</Link></div>
      ) : (
        <div className="bot-grid">{bots.map((bot) => <Link className="bot-card" to={`/bots/${bot.id}`} key={bot.id}><span className="bot-icon"><Bot /></span><h3>{bot.name}</h3><p>{bot.description || "Your custom AI assistant."}</p><span className="model-tag">{bot.provider} · {bot.model}</span></Link>)}</div>
      )}
    </div>
  );
}
