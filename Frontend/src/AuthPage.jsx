import { useState } from "react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import "./AuthPage.css";

const screens = {
  login: { title: "Welcome back", button: "Sign in", path: "/auth/login", fields: ["email", "password"] },
  register: { title: "Create your account", button: "Sign up", path: "/auth/register", fields: ["name", "email", "password"] },
  forgot: { title: "Forgot password?", button: "Send reset link", path: "/auth/forgot", fields: ["email"] },
  reset: { title: "Set a new password", button: "Save password", path: "/auth/reset", fields: ["password"] },
};
const labels = { name: "Name", email: "Email", password: "Password" };

export default function AuthPage() {
  const { user, setUser } = useAuth();
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token"));
  const [mode, setMode] = useState(token ? "reset" : "login");
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const screen = screens[mode];

  const go = (next) => { setMode(next); setMessage(""); setForm({}); };

  const tryGuest = async () => {
    try {
      setUser((await api("/auth/guest", {})).user);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = await api(screen.path, { ...form, token });
      if (data.user) return setUser(data.user);
      if (mode === "reset") {
        window.history.replaceState({}, "", "/");
        go("login");
      }
      setMessage(data.msg);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <form className="auth-box" onSubmit={submit}>
        <img src="/assets/logo-a-letter.svg" alt="AskNest" />
        <h1>{screen.title}</h1>
        {screen.fields.map((f) => (
          <label key={f}>
            {labels[f]}
            <input
              type={f === "name" ? "text" : f}
              required
              minLength={f === "password" && mode !== "login" ? 8 : undefined}
              value={form[f] || ""}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            />
          </label>
        ))}
        {message && <p role="status">{message}</p>}
        <button className="auth-submit" disabled={busy}>{busy ? "Please wait..." : screen.button}</button>
        {!user && (
          <button type="button" onClick={tryGuest}>Continue as guest</button>
        )}
        {mode === "login" ? (
          <>
            <button type="button" onClick={() => go("forgot")}>Forgot password?</button>
            <button type="button" onClick={() => go("register")}>New here? Create an account</button>
          </>
        ) : (
          <button type="button" onClick={() => go("login")}>Back to sign in</button>
        )}
      </form>
    </main>
  );
}
