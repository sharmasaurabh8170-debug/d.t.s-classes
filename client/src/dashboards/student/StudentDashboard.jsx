import { useAuth } from "../../context/AuthContext";
import DashboardView from "../../components/dashboard/DashboardView";
import "../../styles/analytics-dashboard.css";
import "./StudentDashboard.css";

export default function StudentDashboard() {
  const { user } = useAuth();
  return <DashboardView role="student" user={user} />;
}
