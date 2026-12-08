
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Brand from "../../components/Brand";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      await register(form);
      navigate("/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create your account.");
    } finally { setBusy(false); }
  };

  return <div className="auth-page"><div className="auth-aside"><Brand light /><div><span className="eyebrow">START LEARNING</span><h1>Every great journey begins with a first step.</h1><p>Create your student account to get started with D.T.S Classes.</p></div><span className="auth-aside-foot">STUDENT REGISTRATION</span></div><div className="auth-main"><Link className="back-home" to="/"><ArrowLeft size={16} /> Back to website</Link><form className="auth-card" onSubmit={submit}><div className="auth-symbol"><UserPlus /></div><span className="eyebrow blue">STUDENT ACCOUNT</span><h2>Create account</h2><p className="muted">Register with your details. Super Admin approval or enrolment may be required for institute services.</p>{error && <div className="form-error" role="alert">{error}</div>}<label>Full name<input required minLength="2" maxLength="100" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></label><label>Email address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Mobile number <span className="optional">(optional)</span><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91" /></label><label>Password<input type="password" required minLength="8" maxLength="72" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label><button className="button button-primary button-full" disabled={busy}>{busy ? "Creating account…" : "Create student account"}</button><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p></form></div></div>;
}
