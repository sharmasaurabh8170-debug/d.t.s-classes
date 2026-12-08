import { useAuth } from "../../context/AuthContext";
import DashboardView from "../../components/dashboard/DashboardView";
import "../../styles/analytics-dashboard.css";
import "./SuperAdminDashboard.css";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  return <DashboardView role="super_admin" user={user} />;
}
