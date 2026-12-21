import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./features/auth/AuthProvider";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./features/dashboard/Dashboard";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import BotBuilder from "./features/bots/BotBuilder";
import BotList from "./features/bots/BotList";
import ChatPage from "./features/chat/ChatPage";

function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading Neural Studio…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <DashboardLayout />;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading Neural Studio…</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/bots" element={<BotList />} />
        <Route path="/create-bot" element={<BotBuilder />} />
        <Route path="/bots/:botId" element={<ChatPage />} />
        <Route path="/conversations" element={<div className="page"><h1>Conversations</h1><p className="muted">Choose a bot to view its chat history.</p></div>} />
        <Route path="/settings" element={<div className="page"><h1>Settings</h1><p className="muted">Account settings will go here.</p></div>} />
      </Route>
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
}
