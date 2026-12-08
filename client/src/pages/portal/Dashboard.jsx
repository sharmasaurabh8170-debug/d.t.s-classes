
import { ArrowUpRight, BookOpen, CalendarCheck, ClipboardCheck, Clock3 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Dashboard({ role }) {
  const { user } = useAuth();
  const roleName = role.replace("_", " ");
  return <div className="dashboard-page">
    <div className="welcome-panel"><div><span className="eyebrow">YOUR D.T.S WORKSPACE</span><h2>Welcome, {user?.name?.split(" ")[0]}!</h2><p>Your {roleName} portal is ready. More tools will appear here as institute modules are enabled.</p></div><div className="welcome-mark"><BookOpen size={34} /></div></div>
    <div className="dashboard-section-head"><div><h3>Workspace overview</h3><p>Quick access to your learning and institute tools.</p></div></div>
    <div className="stat-grid">
      {[{ icon: BookOpen, label: "My courses", value: "—", note: "No course data yet" }, { icon: CalendarCheck, label: "Attendance", value: "—", note: "Attendance not recorded" }, { icon: ClipboardCheck, label: "Assignments", value: "—", note: "No assignments yet" }, { icon: Clock3, label: "Upcoming", value: "—", note: "No schedule published" }].map(({ icon: Icon, label, value, note }) => <article className="stat-card" key={label}><span className="stat-icon"><Icon size={19} /></span><span className="stat-label">{label}</span><strong>{value}</strong><small>{note}</small></article>)}
    </div>
    <div className="portal-placeholder"><div className="placeholder-icon"><ArrowUpRight size={22} /></div><div><h3>Your portal foundation is set up</h3><p>Live course, attendance, fees, homework and results data will be connected in their respective development phases. No sample statistics are being presented as real records.</p></div></div>
  </div>;
}
