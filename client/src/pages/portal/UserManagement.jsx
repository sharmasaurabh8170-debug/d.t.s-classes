import { useCallback, useEffect, useState } from "react";
import { Search, Plus, RefreshCw, Pencil, KeyRound, Users, X, ShieldCheck } from "lucide-react";
import api from "../../services/api";
import "../../styles/user-management.css";

const emptyForm = { name: "", email: "", phone: "", password: "", role: "student" };
const roles = ["teacher", "student", "parent"];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { data } = await api.get("/users", { params: { search: query, role, status, limit: 100 } });
      setUsers(data.users || []);
    } catch (err) { setError(err.response?.data?.message || "Unable to load accounts."); }
    finally { setLoading(false); }
  }, [query, role, status]);

  useEffect(() => { const timer = setTimeout(loadUsers, 250); return () => clearTimeout(timer); }, [loadUsers]);

  const openCreate = () => { setForm(emptyForm); setModal({ type: "create" }); };
  const openEdit = (item) => { setForm({ name: item.name, email: item.email, phone: item.phone || "", role: item.role, status: item.status }); setModal({ type: "edit", item }); };
  const openPassword = (item) => { setForm({ password: "" }); setModal({ type: "password", item }); };

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      if (modal.type === "create") await api.post("/users", form);
      if (modal.type === "edit") await api.patch(`/users/${modal.item.id}`, { name: form.name, phone: form.phone, role: form.role, status: form.status });
      if (modal.type === "password") await api.patch(`/users/${modal.item.id}/password`, { password: form.password });
      setModal(null); setNotice(modal.type === "create" ? "Account created." : modal.type === "edit" ? "Account updated." : "Password reset and active sessions revoked.");
      await loadUsers();
    } catch (err) { setError(err.response?.data?.message || "The request could not be completed."); }
    finally { setSaving(false); }
  };

  const toggleStatus = async (item) => {
    const next = item.status === "active" ? "suspended" : "active";
    if (!window.confirm(`${next === "suspended" ? "Suspend" : "Reactivate"} ${item.name}'s account?`)) return;
    try { await api.patch(`/users/${item.id}`, { status: next }); setNotice(`Account ${next}.`); await loadUsers(); }
    catch (err) { setError(err.response?.data?.message || "Could not update account status."); }
  };

  return <section className="users-page">
    <div className="users-heading">
      <div><span className="eyebrow blue">ACCESS CONTROL</span><h2>People & accounts</h2><p>Create and manage institute login accounts and their access status.</p></div>
      <button className="button button-primary" onClick={openCreate}><Plus size={16}/> Add account</button>
    </div>
    <div className="users-summary"><div className="users-summary-icon"><Users size={19}/></div><div><strong>{users.length}</strong><span>Accounts in current view</span></div><div className="users-summary-note"><ShieldCheck size={15}/> Role restrictions enforced by the server</div></div>
    <div className="users-toolbar">
      <label className="users-search"><Search size={17}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or phone"/></label>
      <select value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{roles.map((r) => <option key={r} value={r}>{r.replace("_", " ")}</option>)}</select>
      <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select>
      <button className="icon-button users-refresh" onClick={loadUsers} aria-label="Refresh"><RefreshCw size={17}/></button>
    </div>
    {notice && <div className="users-notice">{notice}</div>}{error && <div className="users-error">{error}</div>}
    <div className="users-table-wrap"><table className="users-table"><thead><tr><th>PERSON</th><th>ROLE</th><th>STATUS</th><th>CREATED</th><th>ACTIONS</th></tr></thead><tbody>
      {loading ? <tr><td colSpan="5" className="users-empty">Loading accounts…</td></tr> : users.length === 0 ? <tr><td colSpan="5" className="users-empty">No accounts match these filters.</td></tr> : users.map((item) => <tr key={item.id}>
        <td><div className="users-person"><span className="avatar">{item.name?.[0]?.toUpperCase()}</span><span><b>{item.name}</b><small>{item.email}{item.phone ? ` · ${item.phone}` : ""}</small></span></div></td>
        <td><span className={`role-pill role-${item.role}`}>{item.role.replace("_", " ")}</span></td>
        <td><span className={`status-pill status-${item.status}`}>{item.status}</span></td>
        <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}</td>
        <td><div className="users-actions"><button title="Edit account" onClick={() => openEdit(item)}><Pencil size={15}/></button><button title="Reset password" onClick={() => openPassword(item)}><KeyRound size={15}/></button><button className={item.status === "active" ? "danger-action" : ""} title={item.status === "active" ? "Suspend" : "Reactivate"} onClick={() => toggleStatus(item)}>{item.status === "active" ? "Suspend" : "Reactivate"}</button></div></td>
      </tr>)}
    </tbody></table></div>
    {modal && <div className="users-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}><form className="users-modal" onSubmit={submit}>
      <div className="users-modal-head"><div><span className="eyebrow blue">ACCOUNT MANAGEMENT</span><h3>{modal.type === "create" ? "Create account" : modal.type === "edit" ? "Edit account" : "Reset password"}</h3></div><button type="button" className="icon-button" onClick={() => setModal(null)} aria-label="Close"><X/></button></div>
      {modal.type !== "password" ? <>
        <label>Full name<input required minLength="2" maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></label>
        {modal.type === "create" && <label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/></label>}
        <label>Phone number<input maxLength="20" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/></label>
        {modal.type === "create" && <label>Temporary password (minimum 12 characters)<input required minLength="12" maxLength="72" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/></label>}
        <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{roles.map((r) => <option key={r} value={r}>{r.replace("_", " ")}</option>)}</select></label>
        {modal.type === "edit" && <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select></label>}
      </> : <><p className="users-modal-help">Set a new temporary password for <b>{modal.item.name}</b>. Their existing sessions will be revoked.</p><label>New password<input autoFocus required minLength="12" maxLength="72" type="password" value={form.password} onChange={(e) => setForm({ password: e.target.value })}/></label></>}
      <div className="users-modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Cancel</button><button disabled={saving} className="button button-primary">{saving ? "Saving…" : "Save changes"}</button></div>
    </form></div>}
  </section>;
}
