import { useEffect, useMemo, useState } from "react";
import {
  Users, Search, RefreshCw, Edit3,
  Eye, X, GraduationCap, CheckCircle2,
  Clock, ArrowRightLeft, Layers
} from "lucide-react";

import api from "../../services/api";
import "./StudentManagement.css";

const classes = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3",
  "Class 4", "Class 5", "Class 6",
  "Class 7", "Class 8", "Class 9",
  "Class 10", "Class 11", "Class 12", "CUET"
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  className: "Class 1",
  section: "",
  academicYear: "2026-2027",
  batchId: "",
  address: "",
  city: "",
  guardianName: "",
  guardianPhone: "",
  admissionDate: "",
  previousSchool: "",
  remarks: ""
};

const statusLabels = {
  active: "Active",
  completed: "Completed",
  transferred: "Transferred",
  withdrawn: "Withdrawn"
};

const getBatchName = (batch) => {
  if (!batch) return "Not assigned";

  return (
    batch.batchName ||
    batch.name ||
    batch.title ||
    "Assigned Batch"
  );
};

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({});

  const [loading, setLoading] = useState(true);
  const [batchLoading, setBatchLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState("");

  const [page, setPage] = useState(1);

  const [modal, setModal] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const [parentId, setParentId] = useState("");
  const [statusValue, setStatusValue] = useState("active");

  // Fetch available batches.
  const fetchBatches = async () => {
    setBatchLoading(true);

    try {
      const { data } = await api.get("/class-batches");

      setBatches(data.batches || []);
    } catch (err) {
      console.error(
        "Unable to load class batches:",
        err.response?.data || err
      );

      setBatches([]);
    } finally {
      setBatchLoading(false);
    }
  };

  // Fetch student records.
  const fetchStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/students", {
        params: {
          page,
          limit: 20,
          search: search.trim() || undefined,
          className: classFilter || undefined,
          status: statusFilter || undefined,
          batchId: batchFilter || undefined
        }
      });

      setStudents(data.students || []);
      setPagination(data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load student records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 350);

    return () => clearTimeout(timer);
  }, [page, search, classFilter, statusFilter, batchFilter]);

  const counts = useMemo(() => ({
    total: pagination.total || 0,

    active: students.filter(
      s => s.enrollmentStatus === "active"
    ).length,

    completed: students.filter(
      s => s.enrollmentStatus === "completed"
    ).length,

    transferred: students.filter(
      s => s.enrollmentStatus === "transferred"
    ).length
  }), [students, pagination]);

  // Only active batches should be available for assignment.
  const activeBatches = useMemo(() => {
    return batches.filter(batch => batch.status === "active");
  }, [batches]);

  // Batches compatible with the selected academic details.
  const compatibleBatches = useMemo(() => {
    return activeBatches.filter(batch => {
      return (
        batch.className === form.className &&
        batch.academicYear === form.academicYear &&
        (batch.section || "") === (form.section || "")
      );
    });
  }, [
    activeBatches,
    form.className,
    form.academicYear,
    form.section
  ]);

  const openEdit = (student) => {
    setSelectedStudent(student);

    setForm({
      name: student.user?.name || "",
      email: student.user?.email || "",
      phone: student.user?.phone || "",

      dateOfBirth: student.dateOfBirth
        ? student.dateOfBirth.slice(0, 10)
        : "",

      gender: student.gender || "",
      className: student.className || "Class 1",
      section: student.section || "",
      academicYear: student.academicYear || "2026-2027",

      batchId: student.batch?._id || student.batch || "",

      address: student.address || "",
      city: student.city || "",
      guardianName: student.guardianName || "",
      guardianPhone: student.guardianPhone || "",

      admissionDate: student.admissionDate
        ? student.admissionDate.slice(0, 10)
        : "",

      previousSchool: student.previousSchool || "",
      remarks: student.remarks || ""
    });

    setModal("edit");
    setError("");
    setSuccess("");
  };

  const openView = async (student) => {
    try {
      const { data } = await api.get(`/students/${student._id}`);

      setSelectedStudent(data.student);
      setModal("view");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load student."
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,

      // Changing academic details clears an incompatible batch.
      ...(name === "className" ||
        name === "section" ||
        name === "academicYear"
        ? { batchId: "" }
        : {})
    }));
  };

  // Selecting a batch also synchronizes academic details.
  const handleBatchChange = (e) => {
    const batchId = e.target.value;

    if (!batchId) {
      setForm(prev => ({
        ...prev,
        batchId: ""
      }));

      return;
    }

    const batch = activeBatches.find(
      item => item._id === batchId
    );

    if (!batch) return;

    setForm(prev => ({
      ...prev,
      batchId: batch._id,
      className: batch.className,
      section: batch.section || "",
      academicYear: batch.academicYear
    }));
  };

  const saveStudent = async (e) => {
    e.preventDefault();

    if (!selectedStudent) return;

    setSaving(true);
    setError("");

    try {
      const payload = { ...form };

      if (!payload.dateOfBirth) {
        delete payload.dateOfBirth;
      }

      if (!payload.admissionDate) {
        delete payload.admissionDate;
      }

      if (!payload.gender) {
        delete payload.gender;
      }

      // Explicit null removes the existing batch assignment.
      payload.batchId = payload.batchId || null;

      await api.patch(
        `/students/${selectedStudent._id}`,
        payload
      );

      setSuccess("Student details and batch assignment updated successfully.");

      setModal("");

      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update student details."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async () => {
    if (!selectedStudent) return;

    setSaving(true);
    setError("");

    try {
      await api.patch(
        `/students/${selectedStudent._id}/status`,
        {
          enrollmentStatus: statusValue
        }
      );

      setSuccess("Enrollment status updated.");
      setModal("");

      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Status update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const linkParent = async () => {
    if (!selectedStudent || !parentId.trim()) return;

    setSaving(true);
    setError("");

    try {
      await api.patch(
        `/students/${selectedStudent._id}/parent`,
        {
          parentId: parentId.trim()
        }
      );

      setSuccess("Parent account linked successfully.");
      setParentId("");
      setModal("");

      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to link parent."
      );
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    setModal("");
    setSelectedStudent(null);
    setError("");
  };

  const refreshAll = async () => {
    await Promise.all([
      fetchStudents(),
      fetchBatches()
    ]);
  };

  return (
    <main className="student-management">

      {/* PAGE HEADER */}

      <header className="student-page-header">
        <div>
          <span className="student-eyebrow">
            ACADEMIC MANAGEMENT
          </span>

          <h1>Student Management</h1>

          <p>
            Manage registered students, academic records,
            batch assignments and parent connections.
          </p>
        </div>

        <div className="student-registration-note">
          <Users size={18} />
          Students register through the student portal
        </div>
      </header>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="student-success">
          <CheckCircle2 size={18} />

          {success}

          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="student-error">
          {error}

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <section className="student-stats">

        <article className="student-stat-card">
          <span><Users /></span>

          <div>
            <p>Total Students</p>
            <h2>{counts.total}</h2>
          </div>
        </article>

        <article className="student-stat-card">
          <span><CheckCircle2 /></span>

          <div>
            <p>Active Students (current page)</p>
            <h2>{counts.active}</h2>
          </div>
        </article>

        <article className="student-stat-card">
          <span><GraduationCap /></span>

          <div>
            <p>Completed (current page)</p>
            <h2>{counts.completed}</h2>
          </div>
        </article>

        <article className="student-stat-card">
          <span><ArrowRightLeft /></span>

          <div>
            <p>Transferred (current page)</p>
            <h2>{counts.transferred}</h2>
          </div>
        </article>

      </section>

      {/* STUDENT DIRECTORY */}

      <section className="student-directory">

        <div className="student-directory-heading">
          <div>
            <h2>Student Directory</h2>

            <p>
              View and manage self-registered student accounts.
            </p>
          </div>

          <button
            className="student-refresh-btn"
            onClick={refreshAll}
            disabled={loading || batchLoading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* FILTERS */}

        <div className="student-filters">

          <div className="student-search">
            <Search size={18} />

            <input
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search admission number, name or email..."
            />
          </div>

          <select
            value={classFilter}
            onChange={e => {
              setClassFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Classes</option>

            {classes.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>

            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={batchFilter}
            onChange={e => {
              setBatchFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Batches</option>

            <option value="unassigned">
              No Batch Assigned
            </option>

            {batches.map(batch => (
              <option key={batch._id} value={batch._id}>
                {getBatchName(batch)}
              </option>
            ))}
          </select>

        </div>

        {/* TABLE */}

        <div className="student-table-wrap">

          <table className="student-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Admission No.</th>
                <th>Class</th>
                <th>Assigned Batch</th>
                <th>Academic Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="student-empty">
                    Loading student records...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="7" className="student-empty">
                    No student records found.
                  </td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student._id}>

                    <td>
                      <div className="student-name-cell">

                        <div className="student-avatar">
                          {(student.user?.name || "S")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {student.user?.name || "Unknown"}
                          </strong>

                          <small>
                            {student.user?.email || ""}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td>{student.admissionNumber}</td>

                    <td>
                      {student.className}
                      {student.section
                        ? ` - ${student.section}`
                        : ""}
                    </td>

                    <td>
                      <span className="student-batch-label">
                        <Layers size={14} />

                        {getBatchName(student.batch)}
                      </span>
                    </td>

                    <td>{student.academicYear}</td>

                    <td>
                      <span
                        className={`student-status ${student.enrollmentStatus}`}
                      >
                        {statusLabels[student.enrollmentStatus] ||
                          student.enrollmentStatus}
                      </span>
                    </td>

                    <td>
                      <div className="student-actions">

                        <button
                          title="View"
                          onClick={() => openView(student)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit and assign batch"
                          onClick={() => openEdit(student)}
                        >
                          <Edit3 size={17} />
                        </button>

                        <button
                          title="Change status"
                          onClick={() => {
                            setSelectedStudent(student);
                            setStatusValue(student.enrollmentStatus);
                            setModal("status");
                          }}
                        >
                          <Clock size={17} />
                        </button>

                        <button
                          title="Link parent"
                          onClick={() => {
                            setSelectedStudent(student);
                            setParentId("");
                            setModal("parent");
                          }}
                        >
                          <Users size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        {/* PAGINATION */}

        <div className="student-pagination">

          <span>
            Showing {students.length} of {pagination.total || 0} students
          </span>

          <div>

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>

            <span>
              {page} / {Math.max(1, pagination.pages || 1)}
            </span>

            <button
              disabled={
                page >= (pagination.pages || 1) || loading
              }
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>

          </div>

        </div>

      </section>

      {/* MODALS */}

      {modal && (
        <div
          className="student-modal-backdrop"
          onMouseDown={closeModal}
        >

          <section
            className="student-modal"
            onMouseDown={e => e.stopPropagation()}
          >

            <div className="student-modal-header">

              <div>
                <span className="student-eyebrow">
                  D.T.S CLASSES
                </span>

                <h2>
                  {modal === "edit" && "Edit Student Details"}
                  {modal === "view" && "Student Profile"}
                  {modal === "status" && "Update Enrollment Status"}
                  {modal === "parent" && "Link Parent Account"}
                </h2>
              </div>

              <button onClick={closeModal}>
                <X />
              </button>

            </div>

            {/* EDIT STUDENT */}

            {modal === "edit" && (
              <form
                className="student-form"
                onSubmit={saveStudent}
              >

                <h3>Personal Details</h3>

                <div className="student-form-grid">

                  <label>
                    Student Name *

                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                    />
                  </label>

                  <label>
                    Email *

                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    Phone

                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Date of Birth

                    <input
                      name="dateOfBirth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Gender

                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                </div>

                <h3>Academic Details</h3>

                <div className="student-form-grid">

                  <label>
                    Class *

                    <select
                      name="className"
                      value={form.className}
                      onChange={handleChange}
                      required
                    >
                      {classes.map(c => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Section

                    <input
                      name="section"
                      value={form.section}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Academic Year *

                    <input
                      name="academicYear"
                      value={form.academicYear}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    Admission Date

                    <input
                      name="admissionDate"
                      type="date"
                      value={form.admissionDate}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Previous School

                    <input
                      name="previousSchool"
                      value={form.previousSchool}
                      onChange={handleChange}
                    />
                  </label>

                </div>

                {/* BATCH ASSIGNMENT */}

                <h3>Batch Assignment</h3>

                <div className="student-form-grid">

                  <label className="student-full-width">
                    Assign Class Batch

                    <select
                      value={form.batchId}
                      onChange={handleBatchChange}
                    >
                      <option value="">
                        No Batch Assigned
                      </option>

                      {compatibleBatches.map(batch => (
                        <option
                          key={batch._id}
                          value={batch._id}
                        >
                          {getBatchName(batch)}
                          {batch.capacity
                            ? ` (${batch.enrolledCount || 0}/${batch.capacity})`
                            : ""}
                        </option>
                      ))}
                    </select>

                    <small>
                      {batchLoading
                        ? "Loading batches..."
                        : compatibleBatches.length
                          ? "Only active batches matching the selected class, section and academic year are shown."
                          : "No matching active batch found. Create one under Class & Batch Management."}
                    </small>
                  </label>

                  {form.batchId && (
                    <div className="student-batch-info student-full-width">
                      <CheckCircle2 size={17} />

                      Batch selected. Class, section and academic year
                      are synchronized automatically.
                    </div>
                  )}

                </div>

                <h3>Guardian Details</h3>

                <div className="student-form-grid">

                  <label>
                    Guardian Name

                    <input
                      name="guardianName"
                      value={form.guardianName}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Guardian Phone

                    <input
                      name="guardianPhone"
                      value={form.guardianPhone}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    City

                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    Address

                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="student-full-width">
                    Remarks

                    <textarea
                      name="remarks"
                      value={form.remarks}
                      onChange={handleChange}
                      rows="3"
                    />
                  </label>

                </div>

                <div className="student-modal-footer">

                  <button
                    type="button"
                    className="student-secondary-btn"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="student-primary-btn"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>

              </form>
            )}

            {/* VIEW STUDENT */}

            {modal === "view" && selectedStudent && (
              <div className="student-profile-details">

                <div className="student-profile-heading">

                  <div className="student-avatar large">
                    {(selectedStudent.user?.name || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>{selectedStudent.user?.name}</h3>

                    <p>{selectedStudent.user?.email}</p>

                    <span
                      className={`student-status ${selectedStudent.enrollmentStatus}`}
                    >
                      {statusLabels[selectedStudent.enrollmentStatus]}
                    </span>
                  </div>

                </div>

                <div className="student-detail-grid">

                  {[
                    ["Admission Number", selectedStudent.admissionNumber],
                    ["Phone", selectedStudent.user?.phone],
                    ["Class", selectedStudent.className],
                    ["Section", selectedStudent.section],
                    ["Academic Year", selectedStudent.academicYear],
                    ["Assigned Batch", getBatchName(selectedStudent.batch)],
                    [
                      "Date of Birth",
                      selectedStudent.dateOfBirth
                        ? new Date(selectedStudent.dateOfBirth).toLocaleDateString()
                        : "—"
                    ],
                    ["Gender", selectedStudent.gender],
                    ["Guardian", selectedStudent.guardianName],
                    ["Guardian Phone", selectedStudent.guardianPhone],
                    ["City", selectedStudent.city],
                    ["Address", selectedStudent.address],
                    ["Previous School", selectedStudent.previousSchool],
                    ["Parent Account", selectedStudent.parent?.name || "Not linked"]
                  ].map(([label, value]) => (
                    <div key={label}>
                      <small>{label}</small>
                      <strong>{value || "—"}</strong>
                    </div>
                  ))}

                </div>

                <div className="student-modal-footer">

                  <button
                    className="student-secondary-btn"
                    onClick={closeModal}
                  >
                    Close
                  </button>

                  <button
                    className="student-primary-btn"
                    onClick={() => openEdit(selectedStudent)}
                  >
                    <Edit3 size={16} />
                    Edit Details
                  </button>

                </div>

              </div>
            )}

            {/* UPDATE STATUS */}

            {modal === "status" && (
              <div className="student-action-form">

                <p>
                  Change the enrollment status for{" "}
                  <strong>
                    {selectedStudent?.user?.name}
                  </strong>.
                </p>

                <label>
                  Enrollment Status

                  <select
                    value={statusValue}
                    onChange={e => setStatusValue(e.target.value)}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="student-modal-footer">

                  <button
                    className="student-secondary-btn"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    className="student-primary-btn"
                    onClick={updateStatus}
                    disabled={saving}
                  >
                    {saving ? "Updating..." : "Update Status"}
                  </button>

                </div>

              </div>
            )}

            {/* LINK PARENT */}

            {modal === "parent" && (
              <div className="student-action-form">

                <p>
                  Enter the MongoDB User ID of an existing
                  active parent account.
                </p>

                <label>
                  Parent User ID

                  <input
                    value={parentId}
                    onChange={e => setParentId(e.target.value)}
                    placeholder="24-character parent ID"
                    maxLength={24}
                  />
                </label>

                <div className="student-modal-footer">

                  <button
                    className="student-secondary-btn"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    className="student-primary-btn"
                    onClick={linkParent}
                    disabled={saving || parentId.length !== 24}
                  >
                    {saving ? "Linking..." : "Link Parent"}
                  </button>

                </div>

              </div>
            )}

          </section>

        </div>
      )}

    </main>
  );
}