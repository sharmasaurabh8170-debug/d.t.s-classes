import { useAuth } from "../../context/AuthContext";
import DashboardView from "../../components/dashboard/DashboardView";
import "../../styles/analytics-dashboard.css";
import "./TeacherDashboard.css";

export default function TeacherDashboard() {
  const { user } = useAuth();
  return <DashboardView role="teacher" user={user} />;
}
