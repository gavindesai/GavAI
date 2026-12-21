import { NavLink } from "react-router-dom";
import { Bot, LayoutDashboard, MessageSquare, Settings, Sparkles, Plus } from "lucide-react";
import { logout } from "../services/authService";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Sparkles size={19} /></span> Neural Studio</div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav">
        <NavLink to="/dashboard"><LayoutDashboard size={18} /> Dashboard</NavLink>
        <NavLink to="/bots"><Bot size={18} /> My AI Bots</NavLink>
        <NavLink to="/conversations"><MessageSquare size={18} /> Conversations</NavLink>
        <NavLink to="/settings"><Settings size={18} /> Settings</NavLink>
      </nav>
      <NavLink to="/create-bot" className="create-link"><Plus size={17} /> Create a bot</NavLink>
      <button className="sidebar-logout" onClick={() => void logout()}>Sign out</button>
    </aside>
  );
}
