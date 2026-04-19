import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function LoginPage({ onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      if (err.code === "auth/user-not-found") setError("No account found. Please register.");
      else if (err.code === "auth/wrong-password") setError("Incorrect password. Try again.");
      else if (err.code === "auth/invalid-email") setError("Invalid email address.");
      else if (err.code === "auth/invalid-credential") setError("Invalid email or password.");
      else setError("Login failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">🌿</div>
        <div className="login-title">GreenHouse Monitor</div>
        <div className="login-sub">Sign in to your greenhouse dashboard</div>

        {error && <div className="error-box">{error}</div>}

        <label className="inp-label">Email address</label>
        <input
          className="inp"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        />

        <label className="inp-label">Password</label>
        <input
          className="inp"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        />

        <button className="btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="link-row">
          New here? <a onClick={onSwitch}>Create account</a>
        </div>
      </div>
    </div>
  );
}
