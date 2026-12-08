import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileText,
  Wallet,
  Award,
  Bell,
  Users,
  GraduationCap,
  Clock3,
  Info,
  RefreshCw,
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  UserRound,
  Filter
} from "lucide-react";

import api from "../../services/api";
import "./ModulePage.css";

const content = {
  courses: [
    "My Assigned Batches",
    "View the classes and subjects assigned to you.",
    BookOpen
  ],
  students: [
    "My Students",
    "View student records belonging to your assigned batches.",
    Users
  ],
  teachers: [
    "Teachers",
    "Teaching staff records and assignments will appear here.",
    GraduationCap
  ],
  attendance: [
    "Attendance",
    "Attendance sessions and daily records will appear here.",
    CalendarCheck
  ],
  homework: [
    "Homework & assignments",
    "Assignments, due dates, submissions and teacher feedback will appear here.",
    ClipboardList
  ],
  results: [
    "Examinations & results",
    "Examination schedules, marks entry and published results will appear here.",
    Award
  ],
  examinations: [
    "Examinations",
    "Create examinations, configure subjects and manage marks.",
    Award
  ],
  fees: [
    "Fees & payments",
    "Fee plans, student balances, payment records and receipts will appear here.",
    Wallet
  ],
  timetable: [
    "Timetable",
    "Class schedules and teacher/student timetables will appear here.",
    Clock3
  ],
  materials: [
    "Study materials",
    "Learning notes, documents and resources shared by teachers will appear here.",
    FileText
  ],
  announcements: [
    "Announcements",
    "Institute notices and role-specific announcements will appear here.",
    Bell
  ],
  reports: [
    "Reports",
    "Academic, attendance and fee reports will appear here.",
    FileText
  ],
  admissions: [
    "Admissions",
    "Admission enquiries and application records will appear here.",
    ClipboardList
  ],
  families: [
    "Parent & student links",
    "Parent accounts and their linked student profiles will appear here.",
    Users
  ],
  children: [
    "Linked children",
    "Students linked to your parent account will appear here.",
    Users
  ],
  contact: [
    "Contact institute",
    "Official institute contact details will be displayed here when configured.",
    Info
  ]
};

// ASSIGNED BATCHES
function AssignedBatches() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/summary");
      setBatches(response.data?.teacherBatches || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your assigned batches."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  if (loading) {
    return <div className="module-loading">Loading assigned batches...</div>;
  }

  if (error) {
    return <div className="module-error">{error}</div>;
  }

  if (!batches.length) {
    return <div className="module-empty">No batches assigned yet.</div>;
  }

  return (
    <div className="assigned-batches-grid">
      {batches.map(batch => (
        <article className="assigned-batch-card" key={batch.id}>
          <div className="assigned-batch-icon">
            <BookOpen size={22} />
          </div>

          <div className="assigned-batch-details">
            <h3>{batch.batchName}</h3>

            <p>
              {batch.className}
              {batch.section ? ` • Section ${batch.section}` : ""}
            </p>

            <span>
              Academic Year: {batch.academicYear || "Not specified"}
            </span>

            <div className="assigned-batch-subjects">
              <strong>Subjects</strong>
              <div>
                {batch.subjects?.length ? (
                  batch.subjects.map((subject, index) => (
                    <span key={`${subject}-${index}`}>{subject}</span>
                  ))
                ) : (
                  <small>No subjects specified</small>
                )}
              </div>
            </div>
          </div>

          <span className={`batch-status ${batch.status || "active"}`}>
            {batch.status || "active"}
          </span>
        </article>
      ))}
    </div>
  );
}

// STUDENT PROFILE MODAL
function StudentProfile({ student, onClose }) {
  if (!student) return null;

  const user = student.user || {};
  const batch = student.batch || {};

  return (
    <div className="student-modal-overlay" onClick={onClose}>
      <div
        className="student-profile-modal"
        onClick={event => event.stopPropagation()}
      >
        <div className="student-modal-header">
          <div>
            <span className="workspace-eyebrow">STUDENT PROFILE</span>
            <h2>{user.name || "Student"}</h2>
            <p>{student.admissionNumber || "No admission number"}</p>
          </div>

          <button
            className="student-close-btn"
            onClick={onClose}
            aria-label="Close profile"
          >
            <X size={20} />
          </button>
        </div>

        <div className="student-profile-section">
          <h3>Academic Information</h3>

          <div className="student-profile-grid">
            <div>
              <span>Class</span>
              <strong>{student.className || "—"}</strong>
            </div>

            <div>
              <span>Batch</span>
              <strong>{batch.batchName || "—"}</strong>
            </div>

            <div>
              <span>Section</span>
              <strong>{student.section || "—"}</strong>
            </div>

            <div>
              <span>Academic Year</span>
              <strong>{student.academicYear || "—"}</strong>
            </div>

            <div>
              <span>Admission Date</span>
              <strong>
                {student.admissionDate
                  ? new Date(student.admissionDate).toLocaleDateString("en-IN")
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Enrollment Status</span>
              <strong>{student.enrollmentStatus || "—"}</strong>
            </div>
          </div>
        </div>

        <div className="student-profile-section">
          <h3>Contact Information</h3>

          <div className="student-contact-row">
            <Mail size={17} />
            <span>{user.email || "Email not available"}</span>
          </div>

          <div className="student-contact-row">
            <Phone size={17} />
            <span>{user.phone || "Phone not available"}</span>
          </div>

          <div className="student-contact-row">
            <UserRound size={17} />
            <span>{student.guardianName || "Guardian not specified"}</span>
          </div>

          <div className="student-contact-row">
            <Phone size={17} />
            <span>{student.guardianPhone || "Guardian phone not available"}</span>
          </div>
        </div>

        <div className="student-profile-section">
          <h3>Address</h3>
          <p className="student-address">
            {[student.address, student.city].filter(Boolean).join(", ") || "Address not available"}
          </p>
        </div>
      </div>
    </div>
  );
}

// MY STUDENTS
function MyStudents() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const [search, setSearch] = useState("");
  const [batchId, setBatchId] = useState("");
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, batchId, page]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/students/my-students", {
        params: {
          page,
          limit: 20,
          search: search.trim() || undefined,
          batchId: batchId || undefined
        }
      });

      const data = response.data;

      setStudents(data.students || []);
      setBatches(data.batches || []);
      setPagination(data.pagination || {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your students."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = value => {
    setSearch(value);
    setPage(1);
  };

  const handleBatchFilter = value => {
    setBatchId(value);
    setPage(1);
  };

  return (
    <div className="my-students-container">

      <div className="student-summary-card">
        <div className="student-summary-icon">
          <Users size={25} />
        </div>

        <div>
          <span>Total Assigned Students</span>
          <h2>{pagination.total}</h2>
        </div>
      </div>

      <div className="student-toolbar">
        <div className="student-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search name or admission number..."
            value={search}
            onChange={event => handleSearch(event.target.value)}
          />
        </div>

        <div className="student-filter">
          <Filter size={17} />

          <select
            value={batchId}
            onChange={event => handleBatchFilter(event.target.value)}
          >
            <option value="">All assigned batches</option>

            {batches.map(batch => (
              <option key={batch._id} value={batch._id}>
                {batch.className} - {batch.batchName}
                {batch.section ? ` (${batch.section})` : ""}
              </option>
            ))}
          </select>
        </div>

        <button
          className="student-refresh-btn"
          onClick={fetchStudents}
          disabled={loading}
          title="Refresh students"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {error && (
        <div className="student-error">
          <Info size={18} />
          {error}
          <button onClick={fetchStudents}>Retry</button>
        </div>
      )}

      <div className="student-table-card">
        <div className="student-table-heading">
          <div>
            <h3>Student Directory</h3>
            <p>Students enrolled in your assigned batches</p>
          </div>

          <span>{pagination.total} Students</span>
        </div>

        {loading ? (
          <div className="module-loading">
            <RefreshCw size={19} className="student-spin" />
            Loading students...
          </div>
        ) : !error && students.length === 0 ? (
          <div className="module-empty">
            <Users size={30} />
            <h3>No students found</h3>
            <p>
              No active students were found in your assigned batches.
            </p>
          </div>
        ) : !error ? (
          <>
            <div className="student-table-wrapper">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Admission No.</th>
                    <th>Class & Batch</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map(student => (
                    <tr key={student._id}>
                      <td>
                        <div className="student-name-cell">
                          <div className="student-avatar">
                            {(student.user?.name || "S").charAt(0).toUpperCase()}
                          </div>

                          <strong>
                            {student.user?.name || "Unnamed Student"}
                          </strong>
                        </div>
                      </td>

                      <td>{student.admissionNumber || "—"}</td>

                      <td>
                        <strong>{student.className || "—"}</strong>
                        <small className="student-batch-name">
                          {student.batch?.batchName || "Batch unavailable"}
                        </small>
                      </td>

                      <td>{student.user?.phone || "—"}</td>

                      <td>
                        <span className="student-active-badge">
                          {student.enrollmentStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          className="student-view-btn"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="student-pagination">
              <span>
                Showing {students.length} of {pagination.total} students
              </span>

              <div>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(current => current - 1)}
                >
                  <ChevronLeft size={17} />
                </button>

                <span>
                  Page {pagination.page} of {Math.max(1, pagination.pages)}
                </span>

                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage(current => current + 1)}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>

      <StudentProfile
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}

export default function ModulePage() {
  const { module = "" } = useParams();

  const [title, description, Icon] = content[module] || [
    "Workspace section",
    "This section is not available for this portal.",
    Info
  ];

  return (
    <section className="module-page-card">
      <span className="module-page-icon">
        <Icon size={24} />
      </span>

      <span className="workspace-eyebrow">PORTAL MODULE</span>

      <h2>{title}</h2>
      <p>{description}</p>

      {module === "courses" ? (
        <AssignedBatches />
      ) : module === "students" ? (
        <MyStudents />
      ) : (
        <div className="module-setup-note">
          <Info size={17} />
          <span>
            This module's data-entry workflow and database integration
            are not connected yet.
          </span>
        </div>
      )}
    </section>
  );
}