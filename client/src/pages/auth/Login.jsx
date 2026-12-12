
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Brand from "../../components/Brand";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const user = await login(form);
      window.dispatchEvent(new CustomEvent("dts:toast", { detail: { type: "success", message: "Signed in successfully. Welcome back!" } }));
      navigate(user.role === "student" ? "/student/dashboard" : `/${user.role.replace("_", "-")}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in. Please try again.");
    } finally { setBusy(false); }
  };

  return <div className="auth-page"><div className="auth-aside"><Brand light /><div><span className="eyebrow">WELCOME BACK</span><h1>Your learning journey continues here.</h1><p>Sign in to access your D.T.S Classes workspace.</p></div><span className="auth-aside-foot">D.T.S CLASSES · LEARN · GROW · SUCCEED</span></div><div className="auth-main"><Link className="back-home" to="/"><ArrowLeft size={16} /> Back to website</Link><form className="auth-card" onSubmit={submit}><div className="auth-symbol"><LockKeyhole /></div><span className="eyebrow blue">PORTAL ACCESS</span><h2>Sign in</h2><p className="muted">Enter your registered account details.</p>{error && <div className="form-error" role="alert">{error}</div>}<label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" /></label><button className="button button-primary button-full" disabled={busy}>{busy ? "Signing in…" : "Sign in to your portal"}</button><p className="auth-switch">New to D.T.S Classes? <Link to="/register">Create a student account</Link></p></form></div></div>;
}
