import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users, Search, RefreshCw, Plus, Edit3, Eye, X,
  GraduationCap, CheckCircle2, Clock, Trash2,
  Layers, BookOpen, UserRound, Briefcase
} from "lucide-react";

import api from "../../services/api";
import "./TeacherManagement.css";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  qualification: "",
  specialization: "",
  experienceYears: "0",
  joiningDate: "",
  notes: "",
  assignments: []
};

const employmentLabels = {
  active: "Active",
  inactive: "Inactive",
  on_leave: "On Leave"
};

const getUserId = (teacher) => {
  if (!teacher?.user) return "";
  return typeof teacher.user === "object"
    ? teacher.user._id || teacher.user.id || ""
    : teacher.user;
};

const getBatchName = (batch) => {
  if (!batch) return "Unknown batch";

  return batch.batchName || batch.name || batch.title || "Assigned batch";
};

const getDateValue = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
};

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({});

  const [loading, setLoading] = useState(true);
  const [batchLoading, setBatchLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/teachers", {
        params: {
          page,
          limit: 20,
          search: search.trim() || undefined,
          employmentStatus: statusFilter || undefined
        }
      });

      setTeachers(data.teachers || []);
      setPagination(data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teacher records."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  const fetchBatches = async () => {
    setBatchLoading(true);

    try {
      const { data } = await api.get("/class-batches", {
        params: { status: "active", limit: 100 }
      });

      setBatches(
        (data.batches || []).filter(batch => batch.status === "active")
      );
    } catch (err) {
      console.error("Unable to load batches:", err);
      setBatches([]);
    } finally {
      setBatchLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchTeachers, 300);
    return () => clearTimeout(timer);
  }, [fetchTeachers]);

  useEffect(() => {
    fetchBatches();
  }, []);

  const counts = useMemo(() => ({
    total: pagination.total || 0,
    active: teachers.filter(t => t.employmentStatus === "active").length,
    inactive: teachers.filter(t => t.employmentStatus === "inactive").length,
    onLeave: teachers.filter(t => t.employmentStatus === "on_leave").length
  }), [teachers, pagination]);

  const openCreate = () => {
    setSelectedTeacher(null);

    setForm({
      ...emptyForm,
      assignments: []
    });

    setError("");
    setSuccess("");
    setModal("create");
  };

  const openEdit = (teacher) => {
    setSelectedTeacher(teacher);

    setForm({
      name: teacher.user?.name || "",
      email: teacher.user?.email || "",
      phone: teacher.user?.phone || "",
      password: "",

      qualification: teacher.qualification || "",
      specialization: teacher.specialization || "",
      experienceYears: String(teacher.experienceYears ?? 0),
      joiningDate: getDateValue(teacher.joiningDate),
      notes: teacher.notes || "",

      assignments: (teacher.assignments || []).map(item => ({
        batchId: item.batch?._id || item.batch || "",
        subjects: item.subjects || []
      }))
    });

    setError("");
    setSuccess("");
    setModal("edit");
  };

  const openView = async (teacher) => {
    setError("");

    try {
      const { data } = await api.get(`/teachers/${teacher._id}`);

      setSelectedTeacher(data.teacher);
      setModal("view");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teacher profile."
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addAssignment = () => {
    setForm(prev => ({
      ...prev,
      assignments: [
        ...prev.assignments,
        { batchId: "", subjects: [] }
      ]
    }));
  };

  const removeAssignment = (index) => {
    setForm(prev => ({
      ...prev,
      assignments: prev.assignments.filter((_, i) => i !== index)
    }));
  };

  const changeAssignmentBatch = (index, batchId) => {
    setForm(prev => ({
      ...prev,
      assignments: prev.assignments.map((item, i) =>
        i === index
          ? { batchId, subjects: [] }
          : item
      )
    }));
  };

  const toggleSubject = (index, subject) => {
    setForm(prev => ({
      ...prev,
      assignments: prev.assignments.map((item, i) => {
        if (i !== index) return item;

        const exists = item.subjects.includes(subject);

        return {
          ...item,
          subjects: exists
            ? item.subjects.filter(s => s !== subject)
            : [...item.subjects, subject]
        };
      })
    }));
  };

  const getSelectedBatch = (batchId) => {
    return batches.find(batch => batch._id === batchId);
  };

  const validateAssignments = () => {
    const assignedIds = form.assignments
      .map(item => item.batchId)
      .filter(Boolean);

    if (new Set(assignedIds).size !== assignedIds.length) {
      setError("A batch cannot be assigned more than once.");
      return false;
    }

    for (const assignment of form.assignments) {
      if (!assignment.batchId) {
        setError("Please select a batch for every assignment.");
        return false;
      }
    }

    return true;
  };

  const saveTeacher = async (e) => {
    e.preventDefault();

    if (!validateAssignments()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const assignments = form.assignments.map(item => ({
        batchId: item.batchId,
        subjects: item.subjects
      }));

      const profilePayload = {
        qualification: form.qualification,
        specialization: form.specialization,
        experienceYears: Number(form.experienceYears || 0),
        joiningDate: form.joiningDate
          ? new Date(`${form.joiningDate}T00:00:00.000Z`).toISOString()
          : "",
        notes: form.notes,
        assignments
      };

      if (modal === "create") {
        // 1. Create the teacher's login account.
        const accountResponse = await api.post("/users", {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: "teacher"
        });

        const account = accountResponse.data.user ||
          accountResponse.data;

        const userId = account.id || account._id;

        if (!userId) {
          throw new Error(
            "The account was created, but its user ID was not returned. Check People & Accounts before retrying."
          );
        }

        // 2. Create the professional teacher profile.
        try {
          await api.post("/teachers", {
            userId,
            ...profilePayload
          });
        } catch (profileError) {
          throw new Error(
            `The login account was created successfully, but the teacher profile could not be created. Open People & Accounts and retry using this account. ${
              profileError.response?.data?.message ||
              "Profile creation failed."
            }`
          );
        }

        setSuccess("Teacher account and professional profile created successfully.");
      }

      if (modal === "edit") {
        await api.patch(
          `/teachers/${selectedTeacher._id}`,
          profilePayload
        );

        setSuccess("Teacher profile updated successfully.");
      }

      setModal("");
      await fetchTeachers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to save teacher details."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (teacher, employmentStatus) => {
    if (!window.confirm(
      `Change ${teacher.user?.name}'s employment status to ${employmentLabels[employmentStatus]}?`
    )) return;

    setError("");
    setSuccess("");

    try {
      await api.patch(`/teachers/${teacher._id}/status`, {
        employmentStatus
      });

      setSuccess("Teacher employment status updated.");
      await fetchTeachers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update employment status."
      );
    }
  };

  const deleteTeacher = async (teacher) => {
    const confirmed = window.confirm(
      `Delete the professional profile of ${teacher.user?.name}?\n\nTheir login account will NOT be deleted.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/teachers/${teacher._id}`);

      setSuccess(
        "Teacher profile deleted. The login account remains available in People & Accounts."
      );

      await fetchTeachers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete teacher profile."
      );
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModal("");
    setSelectedTeacher(null);
    setError("");
  };

  const refreshAll = async () => {
    await Promise.all([
      fetchTeachers(),
      fetchBatches()
    ]);
  };

  return (
    <main className="teacher-management">

      {/* HEADER */}

      <header className="teacher-page-header">
        <div>
          <span className="teacher-eyebrow">
            ACADEMIC MANAGEMENT
          </span>

          <h1>Teacher Management</h1>

          <p>
            Manage teacher accounts, professional profiles,
            qualifications and batch assignments.
          </p>
        </div>

        <button
          className="teacher-primary-btn"
          onClick={openCreate}
        >
          <Plus size={17} />
          Add Teacher
        </button>
      </header>

      {/* MESSAGES */}

      {success && (
        <div className="teacher-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="teacher-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <section className="teacher-stats">

        <article className="teacher-stat-card">
          <span><Users /></span>
          <div>
            <p>Total Teachers</p>
            <h2>{counts.total}</h2>
          </div>
        </article>

        <article className="teacher-stat-card">
          <span><CheckCircle2 /></span>
          <div>
            <p>Active (current page)</p>
            <h2>{counts.active}</h2>
          </div>
        </article>

        <article className="teacher-stat-card">
          <span><Clock /></span>
          <div>
            <p>On Leave (current page)</p>
            <h2>{counts.onLeave}</h2>
          </div>
        </article>

        <article className="teacher-stat-card">
          <span><Briefcase /></span>
          <div>
            <p>Inactive (current page)</p>
            <h2>{counts.inactive}</h2>
          </div>
        </article>

      </section>

      {/* DIRECTORY */}

      <section className="teacher-directory">

        <div className="teacher-directory-heading">
          <div>
            <h2>Teacher Directory</h2>
            <p>Professional profiles and assigned teaching batches.</p>
          </div>

          <button
            className="teacher-refresh-btn"
            onClick={refreshAll}
            disabled={loading || batchLoading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* FILTERS */}

        <div className="teacher-filters">

          <div className="teacher-search">
            <Search size={18} />

            <input
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search teacher, email, code or qualification..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Employment Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>

        </div>

        {/* TABLE */}

        <div className="teacher-table-wrap">
          <table className="teacher-table">

            <thead>
              <tr>
                <th>Teacher</th>
                <th>Teacher Code</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Assigned Batches</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="teacher-empty">
                    Loading teacher records...
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="teacher-empty">
                    No teacher profiles found.
                  </td>
                </tr>
              ) : (
                teachers.map(teacher => (
                  <tr key={teacher._id}>

                    <td>
                      <div className="teacher-name-cell">

                        <div className="teacher-avatar">
                          {(teacher.user?.name || "T")
                            .charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {teacher.user?.name || "Unknown"}
                          </strong>

                          <small>
                            {teacher.user?.email || ""}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="teacher-code">
                        {teacher.teacherCode}
                      </span>
                    </td>

                    <td>
                      {teacher.qualification || "—"}
                    </td>

                    <td>
                      {teacher.experienceYears || 0} years
                    </td>

                    <td>
                      <span className="teacher-batch-label">
                        <Layers size={14} />
                        {teacher.assignments?.length || 0} batches
                      </span>
                    </td>

                    <td>
                      <span
                        className={`teacher-status ${teacher.employmentStatus}`}
                      >
                        {employmentLabels[teacher.employmentStatus] ||
                          teacher.employmentStatus}
                      </span>
                    </td>

                    <td>
                      <div className="teacher-actions">

                        <button
                          title="View profile"
                          onClick={() => openView(teacher)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit profile"
                          onClick={() => openEdit(teacher)}
                        >
                          <Edit3 size={16} />
                        </button>

                        <button
                          title="Change employment status"
                          onClick={() => {
                            const next =
                              teacher.employmentStatus === "active"
                                ? "on_leave"
                                : "active";

                            updateStatus(teacher, next);
                          }}
                        >
                          <Clock size={16} />
                        </button>

                        <button
                          title="Delete professional profile"
                          className="teacher-delete-action"
                          onClick={() => deleteTeacher(teacher)}
                        >
                          <Trash2 size={16} />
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

        <div className="teacher-pagination">

          <span>
            Showing {teachers.length} of {pagination.total || 0} teachers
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
              disabled={page >= (pagination.pages || 1) || loading}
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
          className="teacher-modal-backdrop"
          onMouseDown={closeModal}
        >
          <section
            className="teacher-modal"
            onMouseDown={e => e.stopPropagation()}
          >

            <div className="teacher-modal-header">
              <div>
                <span className="teacher-eyebrow">
                  D.T.S CLASSES
                </span>

                <h2>
                  {modal === "create" && "Add New Teacher"}
                  {modal === "edit" && "Edit Teacher Profile"}
                  {modal === "view" && "Teacher Profile"}
                </h2>
              </div>

              <button onClick={closeModal}>
                <X />
              </button>
            </div>

            {/* CREATE / EDIT */}

            {(modal === "create" || modal === "edit") && (
              <form
                className="teacher-form"
                onSubmit={saveTeacher}
              >

                {modal === "create" && (
                  <>
                    <h3>
                      <UserRound size={17} />
                      Login Account Details
                    </h3>

                    <div className="teacher-form-grid">

                      <label>
                        Full Name *

                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          minLength={2}
                          maxLength={100}
                        />
                      </label>

                      <label>
                        Email Address *

                        <input
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                        />
                      </label>

                      <label>
                        Phone Number

                        <input
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          maxLength={20}
                        />
                      </label>

                      <label>
                        Temporary Password *

                        <input
                          name="password"
                          type="password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          minLength={12}
                          maxLength={72}
                        />

                        <small>Minimum 12 characters.</small>
                      </label>

                    </div>
                  </>
                )}

                <h3>
                  <GraduationCap size={18} />
                  Professional Details
                </h3>

                <div className="teacher-form-grid">

                  {modal === "edit" && (
                    <>
                      <label>
                        Teacher Name

                        <input
                          value={form.name}
                          disabled
                        />
                      </label>

                      <label>
                        Email Address

                        <input
                          value={form.email}
                          disabled
                        />
                      </label>
                    </>
                  )}

                  <label>
                    Qualification

                    <input
                      name="qualification"
                      value={form.qualification}
                      onChange={handleChange}
                      maxLength={150}
                      placeholder="e.g. B.Ed, M.Sc, M.A."
                    />
                  </label>

                  <label>
                    Specialization

                    <input
                      name="specialization"
                      value={form.specialization}
                      onChange={handleChange}
                      maxLength={150}
                      placeholder="e.g. Mathematics, Physics"
                    />
                  </label>

                  <label>
                    Experience (Years)

                    <input
                      name="experienceYears"
                      type="number"
                      value={form.experienceYears}
                      onChange={handleChange}
                      min="0"
                      max="60"
                    />
                  </label>

                  <label>
                    Joining Date

                    <input
                      name="joiningDate"
                      type="date"
                      value={form.joiningDate}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="teacher-full-width">
                    Notes

                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="3"
                      maxLength={1000}
                    />
                  </label>

                </div>

                {/* BATCH ASSIGNMENTS */}

                <div className="teacher-assignment-heading">
                  <div>
                    <h3>
                      <BookOpen size={18} />
                      Batch & Subject Assignments
                    </h3>

                    <p>
                      Assign the batches and subjects this teacher will teach.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="teacher-add-assignment"
                    onClick={addAssignment}
                  >
                    <Plus size={15} />
                    Add Batch
                  </button>
                </div>

                {batchLoading ? (
                  <p className="teacher-help">
                    Loading available batches...
                  </p>
                ) : batches.length === 0 ? (
                  <p className="teacher-help">
                    No active batches found. Create an active batch first
                    under Class & Batch Management.
                  </p>
                ) : form.assignments.length === 0 ? (
                  <div className="teacher-no-assignments">
                    No batches assigned yet.
                    <button
                      type="button"
                      onClick={addAssignment}
                    >
                      Assign a batch
                    </button>
                  </div>
                ) : (
                  <div className="teacher-assignment-list">

                    {form.assignments.map((assignment, index) => {
                      const selectedBatch =
                        getSelectedBatch(assignment.batchId);

                      return (
                        <div
                          className="teacher-assignment-card"
                          key={index}
                        >

                          <div className="teacher-assignment-top">
                            <strong>Assignment {index + 1}</strong>

                            <button
                              type="button"
                              onClick={() => removeAssignment(index)}
                              title="Remove assignment"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <label>
                            Select Batch *

                            <select
                              value={assignment.batchId}
                              onChange={e =>
                                changeAssignmentBatch(index, e.target.value)
                              }
                              required
                            >
                              <option value="">Choose an active batch</option>

                              {batches.map(batch => (
                                <option
                                  key={batch._id}
                                  value={batch._id}
                                >
                                  {batch.className} — {getBatchName(batch)}
                                  {" · "}
                                  {batch.academicYear}
                                </option>
                              ))}
                            </select>
                          </label>

                          {selectedBatch && (
                            <div className="teacher-subjects">
                              <span>Subjects</span>

                              {selectedBatch.subjects?.length ? (
                                <div className="teacher-subject-options">
                                  {selectedBatch.subjects.map(subject => (
                                    <label key={subject}>
                                      <input
                                        type="checkbox"
                                        checked={assignment.subjects.includes(subject)}
                                        onChange={() =>
                                          toggleSubject(index, subject)
                                        }
                                      />

                                      {subject}
                                    </label>
                                  ))}
                                </div>
                              ) : (
                                <small>
                                  No subjects are configured for this batch.
                                </small>
                              )}
                            </div>
                          )}

                        </div>
                      );
                    })}

                  </div>
                )}

                <div className="teacher-modal-footer">

                  <button
                    type="button"
                    className="teacher-secondary-btn"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="teacher-primary-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modal === "create"
                        ? "Create Teacher"
                        : "Save Changes"}
                  </button>

                </div>

              </form>
            )}

            {/* VIEW PROFILE */}

            {modal === "view" && selectedTeacher && (
              <div className="teacher-profile-details">

                <div className="teacher-profile-heading">

                  <div className="teacher-avatar large">
                    {(selectedTeacher.user?.name || "T")
                      .charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3>{selectedTeacher.user?.name}</h3>

                    <p>{selectedTeacher.user?.email}</p>

                    <span className={`teacher-status ${selectedTeacher.employmentStatus}`}>
                      {employmentLabels[selectedTeacher.employmentStatus]}
                    </span>
                  </div>

                </div>

                <div className="teacher-detail-grid">

                  {[
                    ["Teacher Code", selectedTeacher.teacherCode],
                    ["Phone", selectedTeacher.user?.phone],
                    ["Qualification", selectedTeacher.qualification],
                    ["Specialization", selectedTeacher.specialization],
                    ["Experience", `${selectedTeacher.experienceYears || 0} years`],
                    [
                      "Joining Date",
                      selectedTeacher.joiningDate
                        ? new Date(selectedTeacher.joiningDate).toLocaleDateString()
                        : "—"
                    ],
                    ["Account Status", selectedTeacher.user?.status],
                    ["Employment Status", employmentLabels[selectedTeacher.employmentStatus]]
                  ].map(([label, value]) => (
                    <div key={label}>
                      <small>{label}</small>
                      <strong>{value || "—"}</strong>
                    </div>
                  ))}

                </div>

                <h3 className="teacher-profile-section-title">
                  Assigned Batches
                </h3>

                {(selectedTeacher.assignments || []).length ? (
                  <div className="teacher-profile-assignments">

                    {selectedTeacher.assignments.map((item, index) => (
                      <div key={index}>
                        <strong>{getBatchName(item.batch)}</strong>

                        <small>
                          {item.batch?.className || ""}
                          {item.batch?.academicYear
                            ? ` · ${item.batch.academicYear}`
                            : ""}
                        </small>

                        <p>
                          {(item.subjects || []).join(", ") || "No subjects selected"}
                        </p>
                      </div>
                    ))}

                  </div>
                ) : (
                  <p className="teacher-help">
                    No batches assigned.
                  </p>
                )}

                {selectedTeacher.notes && (
                  <>
                    <h3 className="teacher-profile-section-title">
                      Notes
                    </h3>

                    <p className="teacher-notes">
                      {selectedTeacher.notes}
                    </p>
                  </>
                )}

                <div className="teacher-modal-footer">

                  <button
                    className="teacher-secondary-btn"
                    onClick={closeModal}
                  >
                    Close
                  </button>

                  <button
                    className="teacher-primary-btn"
                    onClick={() => openEdit(selectedTeacher)}
                  >
                    <Edit3 size={16} />
                    Edit Profile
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