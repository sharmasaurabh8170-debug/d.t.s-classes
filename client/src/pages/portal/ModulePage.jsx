import { useParams } from "react-router-dom";
import { BookOpen, CalendarCheck, ClipboardList, FileText, Wallet, Award, Bell, Users, GraduationCap, Clock3, Info } from "lucide-react";

const content = {
  courses: ["Courses & batches", "Class groups, subjects, batch assignments and enrolments will be managed in this section.", BookOpen],
  students: ["Students", "Student records for the batches assigned to this teacher will appear here.", Users],
  teachers: ["Teachers", "Teaching staff records and assignments will appear here.", GraduationCap],
  attendance: ["Attendance", "Attendance sessions, daily records and attendance summaries will appear here.", CalendarCheck],
  homework: ["Homework & assignments", "Assignments, due dates, submissions and teacher feedback will appear here.", ClipboardList],
  results: ["Examinations & results", "Examination schedules, marks entry and published results will appear here.", Award],
  examinations: ["Examinations", "Create examinations, configure subjects and manage marks.", Award],
  fees: ["Fees & payments", "Fee plans, student balances, payment records and receipts will appear here.", Wallet],
  timetable: ["Timetable", "Class schedules and teacher/student timetables will appear here.", Clock3],
  materials: ["Study materials", "Learning notes, documents and resources shared by teachers will appear here.", FileText],
  announcements: ["Announcements", "Institute notices and role-specific announcements will appear here.", Bell],
  reports: ["Reports", "Academic, attendance and fee reports will appear here.", FileText],
  admissions: ["Admissions", "Admission enquiries and application records will appear here.", ClipboardList],
  families: ["Parent & student links", "Parent accounts and their linked student profiles will appear here.", Users],
  children: ["Linked children", "Students linked to your parent account will appear here.", Users],
  contact: ["Contact institute", "Official institute contact details will be displayed here when configured.", Info]
};

export default function ModulePage() {
  const { module = "" } = useParams();
  const [title, description, Icon] = content[module] || ["Workspace section", "This section is not available for this portal.", Info];
  return <section className="module-page-card">
    <span className="module-page-icon"><Icon size={24}/></span>
    <span className="workspace-eyebrow">PORTAL MODULE</span>
    <h2>{title}</h2>
    <p>{description}</p>
    <div className="module-setup-note"><Info size={17}/><span>This screen is reserved for this module. Its data-entry workflow and database integration are not included in the current project backend yet; no sample records are shown.</span></div>
  </section>;
}
