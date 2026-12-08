import { useAuth } from "../../context/AuthContext";
import DashboardView from "../../components/dashboard/DashboardView";
import "../../styles/analytics-dashboard.css";
import "./ParentDashboard.css";

export default function ParentDashboard() {
  const { user } = useAuth();
  return <DashboardView role="parent" user={user} />;
}
