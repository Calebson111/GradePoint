import { useState, useEffect } from "react";
import "./SemesterList.css";
import {
  DEFAULT_GRADE_SCALE,
} from "../../domain/grading/gradeScale.js";
import { calculateCumulativeSummary } from "../../domain/grading/cumulative.js";
import { formatGpa, formatNumber } from "../../domain/grading/formatters.js";
import { loadAppData, saveAppData } from "../../data/storage/localStorageRepository.js";

const SEMESTER_LEVELS = ["100L", "200L", "300L", "400L", "500L"];
const SEMESTER_NAMES = ["First Semester", "Second Semester"];

const INITIAL_SEMESTER = {
  academicSession: "",
  level: "",
  semesterName: "",
  courses: [],
};

const newCourse = () => ({
  id: crypto.randomUUID?.() || `course-${Date.now()}`,
  courseCode: "",
  courseTitle: "",
  creditUnits: "",
  grade: "",
});

export default function SemesterListPage({ navigate }) {
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addSemesterOpen, setAddSemesterOpen] = useState(false);
  const [newSemester, setNewSemester] = useState({ ...INITIAL_SEMESTER });
  const [newSemesterCourses, setNewSemesterCourses] = useState([
    newCourse(),
  ]);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const data = loadAppData();
    setAppData(data);
    setLoading(false);
  }, []);

  const semesters = appData ? appData.semesters : [];

  const saveData = (next) => {
    const result = saveAppData(next);
    if (!result.success) {
      setMessage({
        type: "error",
        text: "Failed to save to localStorage. Storage may be full or unavailable.",
      });
    } else {
      setAppData(next);
    }
  };

  const handleAddSemester = () => {
    const prevErrors = validateSemesterInputs(newSemester);
    if (!prevErrors.isValid) {
      setMessage({ type: "error", text: prevErrors.errors.join(" ") });
      return;
    }

    const validCourses = newSemesterCourses.filter((c) =>
      validateCourse(c).isValid
    );

    if (validCourses.length === 0) {
      setMessage({ type: "error", text: "Please add at least one valid course." });
      return;
    }

    const semester = {
      id: crypto.randomUUID?.() || `semester-${Date.now()}`,
      ...newSemester,
      courses: validCourses,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const duplicate = semesters.find(
      (s) =>
        s.academicSession === semester.academicSession &&
        s.level === semester.level &&
        s.semesterName === semester.semesterName
    );

    if (duplicate) {
      setMessage({
        type: "error",
        text: "A semester with this session, level, and semester already exists.",
      });
      return;
    }

    const next = {
      ...appData,
      semesters: [...semesters, semester],
    };
    saveData(next);
    setAddSemesterOpen(false);
    setNewSemester({ ...INITIAL_SEMESTER });
    setNewSemesterCourses([newCourse()]);
    setMessage({ type: "success", text: "Semester saved successfully." });
  };

  const handleDeleteSemester = (id) => {
    const next = {
      ...appData,
      semesters: semesters.filter((s) => s.id !== id),
    };
    saveData(next);
    setDeleteConfirmId(null);
    setMessage({ type: "success", text: "Semester deleted." });
  };

  const addCourseRow = () => {
    setNewSemesterCourses([...newSemesterCourses, newCourse()]);
  };

  const removeCourseRow = (id) => {
    setNewSemesterCourses(newSemesterCourses.filter((c) => c.id !== id));
  };

  const updateCourseRow = (id, field, value) => {
    setNewSemesterCourses(
      newSemesterCourses.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      )
    );
  };

  if (loading) {
    return (
      <main className="page">
        <div className="page-container">
          <div className="empty-state">
            <div className="spinner" aria-hidden="true"></div>
            <p className="caption muted">Loading semesters...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page semester-list-page" aria-label="Semester List">
      <div className="page-container">
        <div className="page-header">
          <div className="page-heading">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/records")}
              aria-label="Go back to dashboard"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Back
            </button>
            <h1 className="page-title">Semesters</h1>
            <p className="page-subtitle">
              Manage your saved academic semesters.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setAddSemesterOpen(true)}
          >
            + Add Semester
          </button>
        </div>

        {message && (
          <div className={`alert alert-${message.type}`} role="alert">
            <span className="alert-text">{message.text}</span>
            <button
              className="alert-dismiss"
              onClick={() => setMessage(null)}
              aria-label="Dismiss message"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {semesters.length === 0 ? (
          <div className="empty-state">
            <span className="caption muted">
              No semesters saved yet. Add your first semester to begin tracking.
            </span>
          </div>
        ) : (
          <ul className="semester-list">
            {semesters.map((semester) => {
              const semSummary = calculateCumulativeSummary(
                [semester],
                DEFAULT_GRADE_SCALE
              );
              return (
                <li key={semester.id} className="semester-item card card-padded">
                  <div className="semester-header">
                    <div className="semester-info">
                      <div className="semester-label">
                        {semester.academicSession} — {semester.level} — {semester.semesterName}
                      </div>
                      <div className="semester-meta">
                        <span className="semester-gpa">
                          GPA: {formatGpa(semSummary.gpa)}
                        </span>
                        <span className="semester-units">
                          {formatNumber(semSummary.totalCreditUnits)} units •
                          {formatNumber(semSummary.totalQualityPoints)} QP
                        </span>
                      </div>
                    </div>
                    <div className="semester-actions">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          navigate(`/records/semesters/${semester.id}`)
                        }
                        aria-label={`View ${semester.semesterName} ${semester.academicSession}`}
                      >
                        View Details
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDeleteConfirmId(semester.id)}
                        aria-label={`Delete ${semester.semesterName} ${semester.academicSession}`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="courses-preview">
                    {semester.courses.map((course) => (
                      <div
                        key={course.id}
                        className="course-preview-item"
                      >
                        <span className="course-code">{course.courseCode || "—"}</span>
                        <span className="course-units">
                          {formatNumber(course.creditUnits)} units
                        </span>
                        <span className={`course-grade grade-${course.grade}`}>
                          {course.grade || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {deleteConfirmId && (
          <div className="modal-overlay" onClick={() => setDeleteConfirmId(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="modal-title">Delete Semester</h3>
              <p className="modal-text">
                This will permanently remove the semester and its courses. Your
                cumulative CGPA and carryover status will be recalculated.
              </p>
              <div className="modal-actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setDeleteConfirmId(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteSemester(deleteConfirmId)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {addSemesterOpen && (
          <div className="modal-overlay" onClick={() => setAddSemesterOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Add New Semester</h3>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setAddSemesterOpen(false)}
                  aria-label="Close"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Academic Session</label>
                    <input
                      className="input"
                      type="text"
                      value={newSemester.academicSession}
                      onChange={(e) =>
                        setNewSemester({ ...newSemester, academicSession: e.target.value })
                      }
                      placeholder="e.g. 2026/2027"
                      aria-label="Academic session"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Level</label>
                    <select
                      className="select"
                      value={newSemester.level}
                      onChange={(e) =>
                        setNewSemester({ ...newSemester, level: e.target.value })
                      }
                      aria-label="Academic level"
                    >
                      <option value="">Select level</option>
                      {SEMESTER_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Semester</label>
                    <select
                      className="select"
                      value={newSemester.semesterName}
                      onChange={(e) =>
                        setNewSemester({ ...newSemester, semesterName: e.target.value })
                      }
                      aria-label="Semester name"
                    >
                      <option value="">Select semester</option>
                      {SEMESTER_NAMES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="course-section">
                  <h4 className="section-title">Courses</h4>
                  <div className="course-list">
                    {newSemesterCourses.map((course) => (
                      <div
                        key={course.id}
                        className="course-row card card-padded"
                      >
                        <div className="course-inputs">
                          <div className="field compact">
                            <label className="field-label">Course Code</label>
                            <input
                              className="input"
                              type="text"
                              value={course.courseCode}
                              onChange={(e) =>
                                updateCourseRow(course.id, "courseCode", e.target.value)
                              }
                              placeholder="e.g. CSC 201"
                              aria-label="Course code"
                            />
                          </div>
                          <div className="field compact">
                            <label className="field-label">Course Title (optional)</label>
                            <input
                              className="input"
                              type="text"
                              value={course.courseTitle}
                              onChange={(e) =>
                                updateCourseRow(course.id, "courseTitle", e.target.value)
                              }
                              placeholder="e.g. Introduction to Computing"
                              aria-label="Course title"
                            />
                          </div>
                          <div className="field compact">
                            <label className="field-label">Credit Units</label>
                            <input
                              className={`input ${
                                course.creditUnits !== "" &&
                                (!Number.isFinite(Number(course.creditUnits)) ||
                                  Number(course.creditUnits) <= 0)
                                  ? "error"
                                  : ""
                              }`}
                              type="number"
                              min="0.5"
                              step="0.5"
                              value={course.creditUnits}
                              onChange={(e) =>
                                updateCourseRow(course.id, "creditUnits", e.target.value)
                              }
                              placeholder="3"
                              aria-label="Credit units"
                            />
                            {course.creditUnits !== "" &&
                              (!Number.isFinite(Number(course.creditUnits)) ||
                                Number(course.creditUnits) <= 0) && (
                                <span className="field-error">
                                  Must be a positive number
                                </span>
                              )}
                          </div>
                          <div className="field compact">
                            <label className="field-label">Grade</label>
                            <select
                              className="select"
                              value={course.grade}
                              onChange={(e) =>
                                updateCourseRow(course.id, "grade", e.target.value)
                              }
                              aria-label="Grade"
                            >
                              <option value="">Select grade</option>
                              {["A", "B", "C", "D", "E", "F"].map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>
                            {!course.grade && course.creditUnits !== "" && (
                              <span className="field-error">
                                Please select a grade
                              </span>
                            )}
                          </div>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => removeCourseRow(course.id)}
                            aria-label="Remove course"
                            title="Remove course"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-outline btn-full"
                    onClick={addCourseRow}
                  >
                    + Add Course
                  </button>
                </div>
              </div>
              <div className="modal-actions">
                <button
                  className="btn btn-ghost"
                  onClick={() => setAddSemesterOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleAddSemester}
                >
                  Save Semester
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function validateSemesterInputs(semester) {
  const errors = [];
  if (!semester.academicSession) errors.push("Academic session is required");
  if (!semester.level) errors.push("Level is required");
  if (!semester.semesterName) errors.push("Semester is required");
  return { isValid: errors.length === 0, errors };
}

function validateCourse(course) {
  const errors = [];
  if (!course.courseCode && !course.courseTitle) {
    errors.push("Course code or title is required");
  }
  if (
    course.creditUnits === null ||
    course.creditUnits === undefined ||
    course.creditUnits === "" ||
    !Number.isFinite(Number(course.creditUnits)) ||
    Number(course.creditUnits) <= 0
  ) {
    errors.push("Credit units must be a positive number");
  }
  if (!course.grade || !["A", "B", "C", "D", "E", "F"].includes(course.grade)) {
    errors.push("Please select a valid grade");
  }
  return { isValid: errors.length === 0, errors };
}
