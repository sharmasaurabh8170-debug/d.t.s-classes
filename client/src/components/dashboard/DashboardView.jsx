import "../../styles/dashboard-workspace.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  Activity, ArrowRight, Award, BookOpen, CalendarCheck, CalendarDays,
  ClipboardList, CreditCard, FileText, GraduationCap,
  Megaphone, Users, Wallet, UserRound, Bell
} from "lucide-react";

const dashboards = {
  super_admin: {
    eyebrow: "INSTITUTE OVERVIEW",
    heading: "Institute dashboard",
    intro: "Manage people, academics, finances and daily institute operations.",
    stats: [
      ["Students", "—", "Registered student accounts", Users],
      ["Teachers", "—", "Teaching staff accounts", GraduationCap],
      ["Parents", "—", "Parent portal accounts", UserRound],
      ["Fee collection", "—", "Verified payment records", Wallet]
    ],
    groups: [
      { title: "People & admissions", desc: "Manage institute accounts and admission records.", items: [
        ["People & accounts", "Create and manage teacher, student and parent accounts.", Users, "users"],
        ["Admissions", "Review new enquiries and admission requests.", FileText, "admissions"],
        ["Parents & students", "Manage family and student account connections.", UserRound, "families"]
      ]},
      { title: "Academic management", desc: "Organise teaching, learning and assessment.", items: [
        ["Courses & batches", "Set up classes, subjects, batches and assignments.", BookOpen, "courses"],
        ["Attendance", "Review attendance records across batches.", CalendarCheck, "attendance"],
        ["Homework", "Manage assignments and student submissions.", ClipboardList, "homework"],
        ["Examinations & results", "Set examinations and publish results.", Award, "results"],
        ["Timetable", "Plan class schedules and teaching periods.", CalendarDays, "timetable"],
        ["Study materials", "Manage learning resources and notes.", FileText, "materials"]
      ]},
      { title: "Finance & communication", desc: "Keep payments and institute communication organised.", items: [
        ["Fees & payments", "Configure fee plans and track payments.", CreditCard, "fees"],
        ["Announcements", "Share important institute updates.", Megaphone, "announcements"],
        ["Reports", "Review academic and operational reports.", Activity, "reports"]
      ]}
    ]
  },
  teacher: {
    eyebrow: "TEACHING WORKSPACE",
    heading: "Teaching dashboard",
    intro: "Your assigned classes, student learning and daily teaching tasks.",
    stats: [
      ["Assigned batches", "—", "Batches assigned to your account", BookOpen],
      ["Students", "—", "Students in your batches", Users],
      ["Today's classes", "—", "Classes on your timetable", CalendarDays],
      ["Attendance", "—", "Sessions to mark or review", CalendarCheck]
    ],
    groups: [
      { title: "My teaching", desc: "Manage your classes and student records.", items: [
        ["My batches", "View assigned batches, subjects and students.", BookOpen, "courses"],
        ["My students", "View students in your assigned batches.", Users, "students"],
        ["Class timetable", "Check your daily and weekly schedule.", CalendarDays, "timetable"]
      ]},
      { title: "Classroom work", desc: "Keep attendance, homework and assessments up to date.", items: [
        ["Mark attendance", "Record and review student attendance.", CalendarCheck, "attendance"],
        ["Homework", "Create assignments and review submissions.", ClipboardList, "homework"],
        ["Examinations", "Manage tests, marks and student results.", Award, "results"],
        ["Study materials", "Share notes and resources with students.", FileText, "materials"]
      ]},
      { title: "Communication", desc: "Stay up to date with institute information.", items: [
        ["Announcements", "Read institute notices and updates.", Bell, "announcements"],
        ["My profile", "View your account and update your password.", UserRound, "profile"]
      ]}
    ]
  },
  student: {
    eyebrow: "MY LEARNING",
    heading: "Student dashboard",
    intro: "Your courses, attendance, homework and academic progress in one place.",
    stats: [
      ["My courses", "—", "Courses and subjects you're enrolled in", BookOpen],
      ["Attendance", "—", "Your recorded attendance", CalendarCheck],
      ["Homework due", "—", "Assignments awaiting submission", ClipboardList],
      ["Upcoming tests", "—", "Published tests and examinations", Award]
    ],
    groups: [
      { title: "My learning", desc: "Access your classes and study resources.", items: [
        ["My courses", "View enrolled courses, subjects and batches.", BookOpen, "courses"],
        ["Study materials", "Open notes and resources shared by teachers.", FileText, "materials"],
        ["Class timetable", "Check upcoming classes and timings.", CalendarDays, "timetable"]
      ]},
      { title: "Tasks & progress", desc: "Keep track of your academic responsibilities.", items: [
        ["My homework", "View assignments, due dates and submissions.", ClipboardList, "homework"],
        ["My attendance", "Review your attendance record.", CalendarCheck, "attendance"],
        ["Examination results", "View published marks and performance.", Award, "results"]
      ]},
      { title: "Account & updates", desc: "Stay informed and manage your account.", items: [
        ["Fee details", "Review your fee status and payment history.", CreditCard, "fees"],
        ["Announcements", "Read notices from D.T.S Classes.", Megaphone, "announcements"],
        ["My profile", "View your account and update your password.", UserRound, "profile"]
      ]}
    ]
  },
  parent: {
    eyebrow: "PARENT WORKSPACE",
    heading: "Parent dashboard",
    intro: "Follow your child's attendance, academic progress and institute updates.",
    stats: [
      ["Linked children", "—", "Children connected to your account", Users],
      ["Attendance", "—", "Latest recorded attendance", CalendarCheck],
      ["Homework", "—", "Assignments and pending work", ClipboardList],
      ["Fee status", "—", "Current fee account status", Wallet]
    ],
    groups: [
      { title: "Child's learning", desc: "Keep track of your child's academic activity.", items: [
        ["Child's courses", "View enrolled classes and subjects.", BookOpen, "courses"],
        ["Attendance", "Review attendance records.", CalendarCheck, "attendance"],
        ["Homework progress", "See assigned work and submission status.", ClipboardList, "homework"],
        ["Academic results", "Review published examination results.", Award, "results"]
      ]},
      { title: "Fees & schedule", desc: "Stay informed about payments and upcoming classes.", items: [
        ["Fee details", "Review fee plans, dues and receipts.", CreditCard, "fees"],
        ["Class timetable", "View your child's class schedule.", CalendarDays, "timetable"]
      ]},
      { title: "Updates & account", desc: "Stay connected with the institute.", items: [
        ["Announcements", "Read important institute notices.", Megaphone, "announcements"],
        ["My profile", "View your account and update your password.", UserRound, "profile"]
      ]}
    ]
  }
};

function ModuleCard({ item, base }) {
  const [title, description, Icon, path] = item;
  return <Link className="workspace-module" to={`/${base}/${path}`}>
    <span className="workspace-module-icon"><Icon size={19}/></span>
    <span className="workspace-module-copy"><b>{title}</b><small>{description}</small></span>
    <ArrowRight size={17} className="workspace-arrow"/>
  </Link>;
}

export default function DashboardView({ role, user }) {
  const data = dashboards[role] || dashboards.student;
  const [liveStats, setLiveStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let active = true;
    setStatsLoading(true);
    api.get("/dashboard/summary")
      .then(({ data: response }) => {
        if (active) setLiveStats(response.stats || []);
      })
      .catch((error) => {
        if (active) setStatsError(error.response?.data?.message || "Dashboard summary is temporarily unavailable.");
      })
      .finally(() => { if (active) setStatsLoading(false); });
    return () => { active = false; };
  }, [role]);
  const base = role === "super_admin" ? "super-admin" : role;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long", day: "numeric", month: "long"
  }).format(new Date());

  return <div className={`workspace-dashboard workspace-${role}`}>
    <section className="workspace-welcome">
      <div>
        <span className="workspace-eyebrow">{data.eyebrow}</span>
        <h2>Welcome back, {firstName}</h2>
        <p>{data.intro}</p>
      </div>
      <div className="workspace-today"><CalendarDays size={17}/><span>{today}</span></div>
    </section>

    <section className="workspace-stat-grid" aria-label="Live workspace summary" aria-busy={statsLoading}>
      {(liveStats || data.stats.map(([label, , note, Icon]) => ({ label, value: "—", note, icon: Icon?.displayName || "" }))).map((stat, index) => {
        const fallback = data.stats[index] || data.stats[0];
        const Icon = fallback[3];
        return <article className="workspace-stat" key={stat.label}>
          <span className="workspace-stat-icon"><Icon size={20}/></span>
          <span className="workspace-stat-label">{stat.label}</span>
          <strong>{statsLoading ? "…" : stat.value}</strong>
          <small>{stat.note}</small>
        </article>;
      })}
    </section>
    {statsError && <p className="workspace-stats-error" role="status">{statsError}</p>}

    <div className="workspace-sections">
      {data.groups.map((group) => <section className="workspace-section" key={group.title}>
        <div className="workspace-section-heading">
          <div><h3>{group.title}</h3><p>{group.desc}</p></div>
        </div>
        <div className="workspace-module-grid">
          {group.items.map((item) => <ModuleCard key={item[0]} item={item} base={base}/>)}
        </div>
      </section>)}
    </div>
  </div>;
}
