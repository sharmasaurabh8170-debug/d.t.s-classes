import { useEffect, useState } from "react";
import {
  Plus, Search, RefreshCw, BookOpen, Users,
  Edit3, Trash2, Eye, X, CheckCircle2,
  Power, CalendarDays, GraduationCap
} from "lucide-react";

import api from "../../services/api";
import "./ClassBatchManagement.css";

const classes = [
  "Nursery", "LKG", "UKG",
  ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`),
  "CUET"
];

const emptyForm = {
  className: "Class 1",
  batchName: "",
  section: "",
  academicYear: "2026-2027",
  subjects: "",
  description: "",
  capacity: 40,
  startDate: "",
  endDate: ""
};

export default function ClassBatchManagement() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingBatch, setViewingBatch] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBatches = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/class-batches");

      setBatches(data.batches || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load classes and batches."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (batch) => {
    setEditingId(batch._id);

    setForm({
      className: batch.className,
      batchName: batch.batchName,
      section: batch.section || "",
      academicYear: batch.academicYear,
      subjects: (batch.subjects || []).join(", "),
      description: batch.description || "",
      capacity: batch.capacity || 40,
      startDate: batch.startDate
        ? batch.startDate.slice(0, 10) : "",
      endDate: batch.endDate
        ? batch.endDate.slice(0, 10) : ""
    });

    setError("");
    setModalOpen(true);
  };

  const saveBatch = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        subjects: form.subjects
          .split(",")
          .map(subject => subject.trim())
          .filter(Boolean),
        capacity: Number(form.capacity),
        startDate: form.startDate || null,
        endDate: form.endDate || null
      };

      if (editingId) {
        await api.patch(`/class-batches/${editingId}`, payload);
        setMessage("Batch updated successfully.");
      } else {
        await api.post("/class-batches", payload);
        setMessage("Batch created successfully.");
      }

      setModalOpen(false);
      await loadBatches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save batch."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (batch) => {
    const newStatus =
      batch.status === "active" ? "inactive" : "active";

    if (!window.confirm(
      `Are you sure you want to ${newStatus} this batch?`
    )) return;

    try {
      await api.patch(`/class-batches/${batch._id}/status`, {
        status: newStatus
      });

      setMessage(`Batch ${newStatus} successfully.`);
      await loadBatches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update batch status."
      );
    }
  };

  const deleteBatch = async (batch) => {
    if (!window.confirm(
      `Delete ${batch.className} - ${batch.batchName}?`
    )) return;

    try {
      await api.delete(`/class-batches/${batch._id}`);

      setMessage("Batch deleted successfully.");
      await loadBatches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete batch."
      );
    }
  };

  const viewBatch = async (batch) => {
    try {
      setError("");

      const { data } = await api.get(
        `/class-batches/${batch._id}`
      );

      setViewingBatch(data.batch);
      setStudents(data.students || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load batch details."
      );
    }
  };

  const filteredBatches = batches.filter(batch => {
    const matchesSearch = [
      batch.className,
      batch.batchName,
      batch.section,
      batch.academicYear
    ].join(" ").toLowerCase().includes(search.toLowerCase());

    const matchesClass =
      !classFilter || batch.className === classFilter;

    const matchesStatus =
      !statusFilter || batch.status === statusFilter;

    return matchesSearch && matchesClass && matchesStatus;
  });

  const activeCount = batches.filter(
    batch => batch.status === "active"
  ).length;

  const totalStudents = batches.reduce(
    (sum, batch) => sum + (batch.enrolledStudents || 0),
    0
  );

  return (
    <div className="class-batch-page">

      <div className="cb-header">
        <div>
          <span className="cb-eyebrow">ACADEMIC MANAGEMENT</span>
          <h2>Classes & Batches</h2>
          <p>Create classes, organize batches and manage academic groups.</p>
        </div>

        <button className="cb-primary-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Create batch
        </button>
      </div>

      {message && (
        <div className="cb-message success">
          <CheckCircle2 size={17} />
          {message}
          <button onClick={() => setMessage("")}><X size={16}/></button>
        </div>
      )}

      {error && (
        <div className="cb-message error">
          {error}
          <button onClick={() => setError("")}><X size={16}/></button>
        </div>
      )}

      <div className="cb-stats">
        <article>
          <span><GraduationCap size={21}/></span>
          <div>
            <small>Total batches</small>
            <strong>{batches.length}</strong>
          </div>
        </article>

        <article>
          <span><CheckCircle2 size={21}/></span>
          <div>
            <small>Active batches</small>
            <strong>{activeCount}</strong>
          </div>
        </article>

        <article>
          <span><Users size={21}/></span>
          <div>
            <small>Enrolled students*</small>
            <strong>{totalStudents}</strong>
          </div>
        </article>
      </div>

      <div className="cb-toolbar">
        <div className="cb-search">
          <Search size={18}/>
          <input
            placeholder="Search classes or batches..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={classFilter}
          onChange={e => setClassFilter(e.target.value)}
        >
          <option value="">All classes</option>
          {classes.map(item => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          className="cb-refresh"
          onClick={loadBatches}
          title="Refresh"
        >
          <RefreshCw size={18}/>
        </button>
      </div>

      <div className="cb-table-card">
        <div className="cb-table-heading">
          <div>
            <h3>All batches</h3>
            <p>{filteredBatches.length} batches found</p>
          </div>
        </div>

        {loading ? (
          <div className="cb-empty">
            <RefreshCw className="cb-spinner" size={25}/>
            <p>Loading batches...</p>
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="cb-empty">
            <BookOpen size={35}/>
            <h3>No batches found</h3>
            <p>Create your first class batch to get started.</p>
            <button onClick={openCreateModal}>
              <Plus size={17}/> Create batch
            </button>
          </div>
        ) : (
          <div className="cb-table-scroll">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>CLASS / BATCH</th>
                  <th>ACADEMIC YEAR</th>
                  <th>SUBJECTS</th>
                  <th>STUDENTS</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredBatches.map(batch => (
                  <tr key={batch._id}>
                    <td>
                      <div className="cb-class-cell">
                        <span><GraduationCap size={19}/></span>
                        <div>
                          <b>{batch.className}</b>
                          <small>
                            {batch.batchName}
                            {batch.section ? ` · ${batch.section}` : ""}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{batch.academicYear}</td>

                    <td>
                      {(batch.subjects || []).length
                        ? `${batch.subjects.length} subjects`
                        : "Not added"}
                    </td>

                    <td>
                      {batch.enrolledStudents || 0}
                      {" / "}
                      {batch.capacity}
                    </td>

                    <td>
                      <span className={`cb-status ${batch.status}`}>
                        {batch.status}
                      </span>
                    </td>

                    <td>
                      <div className="cb-actions">
                        <button title="View" onClick={() => viewBatch(batch)}>
                          <Eye size={17}/>
                        </button>

                        <button title="Edit" onClick={() => openEditModal(batch)}>
                          <Edit3 size={17}/>
                        </button>

                        <button
                          title="Activate / deactivate"
                          onClick={() => toggleStatus(batch)}
                        >
                          <Power size={17}/>
                        </button>

                        <button
                          title="Delete"
                          className="delete"
                          onClick={() => deleteBatch(batch)}
                        >
                          <Trash2 size={17}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="cb-footnote">
        *Student totals are currently calculated from active student
        records matching the batch's class and academic year. Exact
        batch-wise enrollment will be connected in the enrollment phase.
      </p>

      {modalOpen && (
        <div className="cb-overlay">
          <form className="cb-modal" onSubmit={saveBatch}>
            <div className="cb-modal-heading">
              <div>
                <span className="cb-eyebrow">ACADEMIC SETUP</span>
                <h3>{editingId ? "Edit batch" : "Create new batch"}</h3>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
              >
                <X/>
              </button>
            </div>

            <div className="cb-form-grid">

              <label>
                Class *
                <select
                  name="className"
                  value={form.className}
                  onChange={updateField}
                  required
                >
                  {classes.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Batch name *
                <input
                  name="batchName"
                  value={form.batchName}
                  onChange={updateField}
                  placeholder="e.g. Morning Batch"
                  required
                  maxLength={100}
                />
              </label>

              <label>
                Section
                <input
                  name="section"
                  value={form.section}
                  onChange={updateField}
                  placeholder="e.g. A"
                />
              </label>

              <label>
                Academic year *
                <input
                  name="academicYear"
                  value={form.academicYear}
                  onChange={updateField}
                  placeholder="2026-2027"
                  required
                />
              </label>

              <label>
                Student capacity *
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={updateField}
                  min="1"
                  required
                />
              </label>

              <label>
                Subjects
                <input
                  name="subjects"
                  value={form.subjects}
                  onChange={updateField}
                  placeholder="English, Maths, Science"
                />
                <small>Separate subjects using commas.</small>
              </label>

              <label>
                Start date
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={updateField}
                />
              </label>

              <label>
                End date
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={updateField}
                />
              </label>

              <label className="cb-full">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows="3"
                  placeholder="Enter batch details..."
                />
              </label>

            </div>

            {error && <div className="cb-message error">{error}</div>}

            <div className="cb-modal-actions">
              <button
                type="button"
                className="cb-cancel"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cb-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Save changes" : "Create batch"}
              </button>
            </div>
          </form>
        </div>
      )}

      {viewingBatch && (
        <div className="cb-overlay">
          <div className="cb-modal cb-details-modal">
            <div className="cb-modal-heading">
              <div>
                <span className="cb-eyebrow">BATCH INFORMATION</span>
                <h3>{viewingBatch.className} - {viewingBatch.batchName}</h3>
              </div>

              <button onClick={() => setViewingBatch(null)}>
                <X/>
              </button>
            </div>

            <div className="cb-detail-grid">
              <div><small>Academic year</small><b>{viewingBatch.academicYear}</b></div>
              <div><small>Section</small><b>{viewingBatch.section || "—"}</b></div>
              <div><small>Capacity</small><b>{viewingBatch.capacity}</b></div>
              <div><small>Status</small><b>{viewingBatch.status}</b></div>
              <div><small>Start date</small><b>{viewingBatch.startDate ? new Date(viewingBatch.startDate).toLocaleDateString() : "—"}</b></div>
              <div><small>End date</small><b>{viewingBatch.endDate ? new Date(viewingBatch.endDate).toLocaleDateString() : "—"}</b></div>
            </div>

            <div className="cb-subject-list">
              <h4>Subjects</h4>
              {(viewingBatch.subjects || []).length
                ? viewingBatch.subjects.map(subject => (
                    <span key={subject}>{subject}</span>
                  ))
                : <p>No subjects added.</p>}
            </div>

            <div className="cb-enrolled-list">
              <h4>Matching active students ({students.length})</h4>

              {students.length ? students.map(student => (
                <div className="cb-student-row" key={student._id}>
                  <div>
                    <b>{student.user?.name || "Student"}</b>
                    <small>{student.admissionNumber}</small>
                  </div>
                  <small>{student.user?.email || ""}</small>
                </div>
              )) : <p>No matching active students found.</p>}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}