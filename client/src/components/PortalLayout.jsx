import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  BookOpen,
  CalendarCheck,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
  ShieldCheck,
  Wallet,
  Settings,
  GraduationCap,
  FileText,
  UserRound,
  ChevronDown
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";

const navigation = {
  super_admin: [
    ["dashboard", "Overview", LayoutDashboard],
    ["users", "People & accounts", ShieldCheck],
    ["students", "Students", Users],
    ["teachers", "Teacher management", GraduationCap],
    ["courses", "Courses & batches", GraduationCap],
    ["attendance", "Attendance", CalendarCheck],
    ["homework", "Academics", BookOpen],
    ["results", "Examinations & results", ChartNoAxesCombined],
    ["fees", "Fees & payments", Wallet],
    ["reports", "Reports", FileText],
    ["announcements", "Announcements", ClipboardList]
  ],

  teacher: [
    ["dashboard", "Teaching overview", LayoutDashboard],
    ["courses", "My assigned batches", GraduationCap],
    ["students", "My students", Users],
    ["attendance", "Mark attendance", CalendarCheck],
    ["homework", "Manage homework", ClipboardList],
    ["results", "Examinations & results", ChartNoAxesCombined],
    ["timetable", "My timetable", CalendarCheck],
    ["materials", "Study materials", BookOpen]
  ],

  student: [
    ["dashboard", "Learning overview", LayoutDashboard],
    ["courses", "My courses", BookOpen],
    ["materials", "Study materials", FileText],
    ["attendance", "My attendance", CalendarCheck],
    ["homework", "My homework", ClipboardList],
    ["results", "My results", ChartNoAxesCombined],
    ["fees", "Fee details", Wallet],
    ["timetable", "Class timetable", CalendarCheck]
  ],

  parent: [
    ["dashboard", "Parent overview", LayoutDashboard],
    ["courses", "Child's courses", BookOpen],
    ["attendance", "Child's attendance", CalendarCheck],
    ["homework", "Homework progress", ClipboardList],
    ["results", "Academic results", ChartNoAxesCombined],
    ["fees", "Fee details", Wallet],
    ["timetable", "Class timetable", CalendarCheck]
  ]
};

const portalNames = {
  super_admin: "Super Admin Portal",
  teacher: "Teacher Portal",
  student: "Student Portal",
  parent: "Parent Portal"
};

export default function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || "student";
  const portalName = portalNames[role] || "Learning Portal";
  const links = navigation[role] || navigation.student;

  const initials = (user?.name || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const signOut = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="portal-shell analytics-shell">

      {menuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`portal-sidebar analytics-sidebar ${
          menuOpen ? "is-open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <Brand light />
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "dashboard"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `side-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <NavLink
            to="profile"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `side-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={18} />
            <span>Account settings</span>
          </NavLink>

          <div className="user-mini">
            <span className="avatar">{initials}</span>

            <span>
              <b>{user?.name || "User"}</b>
              <small>{portalName}</small>
            </span>
          </div>

          <button
            type="button"
            className="side-link logout-link"
            onClick={signOut}
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>

        </div>
      </aside>

      <main className="portal-main analytics-main">

        <header className="portal-topbar analytics-topbar">

          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(value => !value)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <div className="topbar-heading">
            <h1>{portalName}</h1>
          </div>

          <div className="topbar-actions">

            <button
              type="button"
              className={`profile-trigger ${
                profileOpen ? "is-open" : ""
              }`}
              onClick={() => setProfileOpen(value => !value)}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
            >
              <span className="avatar">{initials}</span>
              <span className="profile-trigger-name">
                {user?.name || "My account"}
              </span>
              <ChevronDown size={16} />
            </button>

            {profileOpen && (
              <div className="profile-popover">

                <div className="profile-popover-user">
                  <b>{user?.name || "User"}</b>
                  <small>{user?.email || ""}</small>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate(
                      `/${role === "super_admin" ? "super-admin" : role}/profile`
                    );
                  }}
                >
                  <UserRound size={16} />
                  My profile
                </button>

                <button type="button" onClick={signOut}>
                  <LogOut size={16} />
                  Sign out
                </button>

              </div>
            )}

          </div>
        </header>

        <div
          className="portal-content analytics-content"
          onClick={() => profileOpen && setProfileOpen(false)}
        >
          <Outlet />
        </div>

      </main>
    </div>
  );
}