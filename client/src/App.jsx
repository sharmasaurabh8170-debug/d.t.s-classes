import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";

import Home from "./pages/public/Home";
import InfoPage from "./pages/public/InfoPage";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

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
import ToastViewport from "./components/feedback/ToastViewport";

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

function PageTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const pageMeta = {
      "/": {
        title: "D.T.S Classes | Learn. Grow. Succeed.",
        description: "D.T.S Classes provides structured academic learning, expert guidance and supportive teaching for Nursery to Class 12, plus CUET preparation. Explore courses and enquire about admission."
      },
      "/about": {
        title: "About Us | D.T.S Classes",
        description: "Discover the learning approach at D.T.S Classes, focused on strong foundations, academic confidence and student growth from early years through senior school."
      },
      "/courses": {
        title: "Courses & Batches | D.T.S Classes",
        description: "Explore D.T.S Classes programmes and batches for Nursery, LKG, UKG, Classes 1–12 and CUET preparation. Find a learning pathway that suits your goals."
      },
      "/contact": {
        title: "Contact Us | D.T.S Classes",
        description: "Get in touch with D.T.S Classes for course information, admission enquiries and details about our academic programmes."
      },
      "/login": {
        title: "Portal Login | D.T.S Classes",
        description: "Sign in to the D.T.S Classes learning portal to access your role-based academic dashboard and institute services."
      },
      "/register": {
        title: "Create Account | D.T.S Classes",
        description: "Create your D.T.S Classes student account to begin your learning journey and access available academic services."
      },
      "/unauthorized": {
        title: "Access Restricted | D.T.S Classes",
        description: "This D.T.S Classes portal page requires a different account role or permission. Return to the home page or sign in with the correct account."
      }
    };

    const portalLabels = {
      "super-admin": "Super Admin",
      teacher: "Teacher",
      student: "Student",
      parent: "Parent"
    };
    const moduleLabels = {
      dashboard: "Dashboard",
      profile: "My Profile",
      users: "People & Accounts",
      students: "Students",
      teachers: "Teacher Management",
      courses: "Courses & Batches",
      attendance: "Attendance",
      homework: "Homework",
      results: "Examinations & Results",
      fees: "Fees & Payments",
      reports: "Reports",
      announcements: "Announcements",
      timetable: "Timetable",
      materials: "Study Materials"
    };

    let title = pageMeta[path]?.title;
    let description = pageMeta[path]?.description;
    if (!title) {
      const parts = path.split("/").filter(Boolean);
      const portal = portalLabels[parts[0]];
      if (portal) {
        const module = moduleLabels[parts[1]] || "Learning Portal";
        title = `${module} | ${portal} Portal | D.T.S Classes`;
        description = `Access ${module.toLowerCase()} tools and information in the ${portal} portal at D.T.S Classes.`;
      } else {
        title = "Page Not Found | D.T.S Classes";
        description = "The page you requested could not be found on the D.T.S Classes website. Visit the homepage to continue. ";
      }
    }

    document.title = title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute("content", description || "D.T.S Classes — Learn, Grow and Succeed with structured academic learning and supportive guidance.");
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description || "D.T.S Classes — Learn, Grow and Succeed.");
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <PageTitleManager />
      <ToastViewport />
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
            description="For admission and course enquiries, use the enquiry section on our homepage. Institute phone, WhatsApp and address details have not been supplied for publication yet."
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
      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  );
}
