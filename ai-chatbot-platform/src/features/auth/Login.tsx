import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, loginWithGoogle } from "../../services/authService";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("Unable to sign in. Check your details and try again.");
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand auth-brand">✦ Neural Studio</div>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to your AI workspace.</p>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error">{error}</p>}
        <button className="primary-button" type="submit">Sign in</button>
        <button className="secondary-button" type="button" onClick={() => void loginWithGoogle().then(() => navigate("/dashboard")).catch(() => setError("Google sign-in failed."))}>Continue with Google</button>
        <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
