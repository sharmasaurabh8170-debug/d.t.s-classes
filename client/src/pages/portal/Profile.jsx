import { useState } from "react";
import { KeyRound, UserRound, ShieldCheck, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);

  const update = (event) => setForm(prev => ({ ...prev, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    if (form.newPassword.length < 12) {
      setStatus({ type: "error", message: "Your new password must contain at least 12 characters." });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: "error", message: "The new passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch("/users/me/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setStatus({ type: "success", message: data.message || "Password changed successfully. Please sign in again." });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.message || "Unable to change password. Please try again." });
    } finally { setSaving(false); }
  };

  return <div className="profile-page">
    <div className="profile-page-heading"><span className="workspace-eyebrow">ACCOUNT</span><h2>My profile</h2><p>View your account details and keep your sign-in secure.</p></div>
    <section className="profile-summary-card">
      <span className="profile-large-avatar">{(user?.name || "U").trim().charAt(0).toUpperCase()}</span>
      <div><h3>{user?.name || "User"}</h3><p>{user?.email || "Email not available"}</p><span className="profile-role-pill"><ShieldCheck size={14}/>{(user?.role || "user").replace("_", " ")}</span></div>
    </section>
    <section className="profile-details-card">
      <div className="profile-card-heading"><UserRound size={19}/><div><h3>Account information</h3><p>These details are associated with your signed-in account.</p></div></div>
      <div className="profile-detail-grid">
        <div><small>Full name</small><b>{user?.name || "—"}</b></div>
        <div><small>Email address</small><b>{user?.email || "—"}</b></div>
        <div><small>Phone number</small><b>{user?.phone || "Not added"}</b></div>
        <div><small>Portal access</small><b>{(user?.role || "user").replace("_", " ")}</b></div>
      </div>
    </section>
    <section className="profile-details-card">
      <div className="profile-card-heading"><KeyRound size={19}/><div><h3>Change password</h3><p>Use at least 12 characters. You may need to sign in again after changing it.</p></div></div>
      <form className="password-form" onSubmit={submit}>
        <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={update} required/></label>
        <label>New password<input type="password" name="newPassword" autoComplete="new-password" minLength={12} value={form.newPassword} onChange={update} required/></label>
        <label>Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={12} value={form.confirmPassword} onChange={update} required/></label>
        {status.message && <div className={`profile-feedback ${status.type}`}>{status.type === "success" ? <CheckCircle2 size={17}/> : <AlertCircle size={17}/>}<span>{status.message}</span></div>}
        <button className="profile-save-button" type="submit" disabled={saving}><Save size={16}/>{saving ? "Updating..." : "Update password"}</button>
      </form>
    </section>
  </div>;
}
