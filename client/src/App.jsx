import { Navigate, Route, Routes } from "react-router-dom";

import Home from "./pages/public/Home";
import InfoPage from "./pages/public/InfoPage";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";

import ProtectedRoute from "./routes/ProtectedRoute";
import PortalLayout from "./components/PortalLayout";

import SuperAdminDashboard from "./dashboards/super-admin/SuperAdminDashboard";
import TeacherDashboard from "./dashboards/teacher/TeacherDashboard";
import StudentDashboard from "./dashboards/student/StudentDashboard";
import ParentDashboard from "./dashboards/parent/ParentDashboard";

import Profile from "./pages/portal/Profile";
import ModulePage from "./pages/portal/ModulePage";
import UserManagement from "./pages/portal/UserManagement";
import StudentManagement from "./pages/portal/StudentManagement";
import TeacherManagement from "./pages/portal/TeacherManagement";
import ClassBatchManagement from "./pages/portal/ClassBatchManagement";

const portals = [
  {
    path: "super-admin",
    role: "super_admin",
    title: "Super Admin Portal",
    dashboard: <SuperAdminDashboard />
  },
  {
    path: "teacher",
    role: "teacher",
    title: "Teacher Portal",
    dashboard: <TeacherDashboard />
  },
  {
    path: "student",
    role: "student",
    title: "Student Portal",
    dashboard: <StudentDashboard />
  },
  {
    path: "parent",
    role: "parent",
    title: "Parent Portal",
    dashboard: <ParentDashboard />
  }
];

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />

      <Route
        path="/about"
        element={
          <InfoPage
            title="About D.T.S Classes"
            description="Building strong foundations and inspiring confident learners from Nursery to Class 12, with CUET preparation."
          />
        }
      />

      <Route
        path="/courses"
        element={
          <InfoPage
            title="Courses & batches"
            description="D.T.S Classes learning pathways include Nursery, LKG, UKG, Classes 1–12 and CUET preparation."
          />
        }
      />

      <Route
        path="/contact"
        element={
          <InfoPage
            title="Contact D.T.S Classes"
            description="Official institute contact details and location will be published here once configured."
          />
        }
      />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected portals */}
      {portals.map(({ path, role, dashboard }) => (
        <Route
          key={role}
          element={<ProtectedRoute allowedRoles={[role]} />}
        >
          <Route path={`/${path}`} element={<PortalLayout />}>
            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            <Route path="dashboard" element={dashboard} />

            <Route path="profile" element={<Profile />} />

            {/* Super Admin only */}
            {role === "super_admin" && (
              <>
                <Route path="users" element={<UserManagement />} />

                <Route
                  path="students"
                  element={<StudentManagement />}
                />

                <Route
                  path="teachers"
                  element={<TeacherManagement />}
                />

                <Route
                  path="courses"
                  element={<ClassBatchManagement />}
                />
              </>
            )}

            {/* Other portal modules */}
            <Route path=":module" element={<ModulePage />} />
          </Route>
        </Route>
      ))}

      {/* Fallback */}
      <Route
        path="*"
        element={
          <InfoPage
            title="Page not found"
            description="The page you are looking for does not exist."
          />
        }
      />
    </Routes>
  );
}