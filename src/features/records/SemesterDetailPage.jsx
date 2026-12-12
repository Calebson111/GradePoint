import { useState, useEffect } from "react";
import "./SemesterDetail.css";
import {
  DEFAULT_GRADE_SCALE,
} from "../../domain/grading/gradeScale.js";
import { calculateCumulativeSummary } from "../../domain/grading/cumulative.js";
import { formatGpa, formatNumber } from "../../domain/grading/formatters.js";
import { loadAppData, saveAppData } from "../../data/storage/localStorageRepository.js";

const newCourse = () => ({
  id: crypto.randomUUID?.() || `course-${Date.now()}`,
  courseCode: "",
  courseTitle: "",
  creditUnits: "",
  grade: "",
});

export default function SemesterDetailPage({ navigate }) {
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [message, setMessage] = useState(null);

  const semesterId = window.location.pathname.split("/").filter(Boolean).pop();

  useEffect(() => {
    const data = loadAppData();
    setAppData(data);
    setLoading(false);
  }, []);

  const semester = appData ? appData.semesters.find((s) => s.id === semesterId) : null;
  const semSummary = semester
    ? calculateCumulativeSummary([semester], DEFAULT_GRADE_SCALE)
    : { totalCreditUnits: 0, totalQualityPoints: 0, gpa: null, totalAttempts: 0 };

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

  const handleDeleteSemester = () => {
    const next = {
      ...appData,
      semesters: appData.semesters.filter((s) => s.id !== semesterId),
    };
    saveData(next);
    setDeleteConfirmId(null);
    navigate("/records/semesters");
  };

  const handleUpdateCourse = (courseId, field, value) => {
    setEditValues((prev) => ({ ...prev, [courseId]: { ...prev[courseId], [field]: value } }));
  };

  const handleSaveCourseEdit = (courseId) => {
    const values = editValues[courseId];
    if (!values) return;

    const next = {
      ...appData,
      semesters: appData.semesters.map((s) =>
        s.id === semesterId
          ? {
              ...s,
              courses: s.courses.map((c) =>
                c.id === courseId ? { ...c, ...values } : c
              ),
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    };
    saveData(next);
    setEditingCourseId(null);
    setEditValues((prev) => {
      const next = { ...prev };
      delete next[courseId];
      return next;
    });
  };

  const handleCancelCourseEdit = (courseId) => {
    setEditingCourseId(null);
    setEditValues((prev) => {
      const next = { ...prev };
      delete next[courseId];
      return next;
    });
  };

  const handleRemoveCourse = (courseId) => {
    const next = {
      ...appData,
      semesters: appData.semesters.map((s) =>
        s.id === semesterId
          ? {
              ...s,
              courses: s.courses.filter((c) => c.id !== courseId),
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    };
    saveData(next);
  };

  const addCourse = () => {
    if (!semester) return;
    const courseEntry = newCourse();
    const next = {
      ...appData,
      semesters: appData.semesters.map((s) =>
        s.id === semesterId
          ? { ...s, courses: [...s.courses, courseEntry], updatedAt: new Date().toISOString() }
          : s
      ),
    };
    saveData(next);
  };

  if (loading || !semester) {
    return (
      <main className="page">
        <div className="page-container">
          {loading ? (
            <div className="empty-state">
              <div className="spinner" aria-hidden="true"></div>
              <p className="caption muted">Loading semester...</p>
            </div>
          ) : (
            <div className="empty-state">
              <h2 className="empty-title">Semester Not Found</h2>
              <p className="empty-description">
                The requested semester could not be found.
              </p>
              <div className="empty-actions">
                <button className="btn btn-primary" onClick={() => navigate("/records/semesters")}>
                  Back to Semesters
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="page semester-detail-page" aria-label="Semester Details">
      <div className="page-container">
        <div className="page-header">
          <div className="page-heading">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/records/semesters")}
              aria-label="Go back to semesters"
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
            <div>
              <h1 className="page-title">
                {semester.academicSession} — {semester.level} — {semester.semesterName}
              </h1>
              <p className="page-subtitle">
                Semester GPA and course records.
              </p>
            </div>
          </div>
          <div className="header-actions">
            <button
              className="btn btn-outline btn-sm"
              onClick={() => navigate("/records/semesters")}
            >
              All Semesters
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setDeleteConfirmId(semester.id)}
            >
              Delete Semester
            </button>
          </div>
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

        <div className="semester-result">
          <div className="result-card card card-padded">
            <div className="result-header">
              <h2 className="result-title">Semester GPA</h2>
              {!semester.courses.some((c) => c.grade && ["A","B","C","D","E","F"].includes(c.grade)) && (
                <span className="result-badge warning">
                  Add valid courses to see result
                </span>
              )}
            </div>
            <div className="result-main">
              <div className="result-value-container">
                <span className="result-value">
                  {formatGpa(semSummary.gpa)}
                </span>
                <span className="result-scale"> / 5.00</span>
              </div>
              <p className="result-description">
                {semester.courses.length} course attempt(s) recorded.
              </p>
            </div>
            <div className="result-metrics">
              <div className="metric-card">
                <span className="metric-label">Credit Units</span>
                <span className="metric-value num">{formatNumber(semSummary.totalCreditUnits)}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Quality Points</span>
                <span className="metric-value num">{formatNumber(semSummary.totalQualityPoints)}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Attempts</span>
                <span className="metric-value num">{formatNumber(semSummary.totalAttempts)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="courses-section">
          <h3 className="section-title">Courses</h3>
          <div className="course-list">
            {semester.courses.map((course) => {
              const isEditing = editingCourseId === course.id;
              const current = isEditing
                ? { ...course, ...(editValues[course.id] || {}) }
                : course;
              return (
                <div key={course.id} className={`course-row card card-padded ${isEditing ? "course-editing" : ""}`}>
                  {isEditing ? (
                    <div className="course-inputs">
                      <div className="field compact">
                        <label className="field-label">Course Code</label>
                        <input
                          className="input"
                          type="text"
                          value={current.courseCode || ""}
                          onChange={(e) => handleUpdateCourse(course.id, "courseCode", e.target.value)}
                          aria-label="Course code"
                        />
                      </div>
                      <div className="field compact">
                        <label className="field-label">Course Title (optional)</label>
                        <input
                          className="input"
                          type="text"
                          value={current.courseTitle || ""}
                          onChange={(e) => handleUpdateCourse(course.id, "courseTitle", e.target.value)}
                          aria-label="Course title"
                        />
                      </div>
                      <div className="field compact">
                        <label className="field-label">Credit Units</label>
                        <input
                          className={`input ${current.creditUnits !== "" && (!Number.isFinite(Number(current.creditUnits)) || Number(current.creditUnits) <= 0) ? "error" : ""}`}
                          type="number"
                          min="0.5"
                          step="0.5"
                          value={current.creditUnits || ""}
                          onChange={(e) => handleUpdateCourse(course.id, "creditUnits", e.target.value)}
                          aria-label="Credit units"
                        />
                        {current.creditUnits !== "" && (!Number.isFinite(Number(current.creditUnits)) || Number(current.creditUnits) <= 0) && (
                          <span className="field-error">Must be a positive number</span>
                        )}
                      </div>
                      <div className="field compact">
                        <label className="field-label">Grade</label>
                        <select
                          className="select"
                          value={current.grade || ""}
                          onChange={(e) => handleUpdateCourse(course.id, "grade", e.target.value)}
                          aria-label="Grade"
                        >
                          <option value="">Select grade</option>
                          {["A", "B", "C", "D", "E", "F"].map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                        {!current.grade && current.creditUnits !== "" && (
                          <span className="field-error">Please select a grade</span>
                        )}
                      </div>
                      <div className="course-actions">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSaveCourseEdit(course.id)}
                          aria-label="Save changes"
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleCancelCourseEdit(course.id)}
                          aria-label="Cancel"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="course-info">
                      <div className="course-main">
                        <span className="course-code">{course.courseCode || "—"}</span>
                        {course.courseTitle && <span className="course-title">{course.courseTitle}</span>}
                        <span className="course-units">{formatNumber(course.creditUnits)} units</span>
                        <span className={`course-grade grade-${course.grade || "none"}`}>{course.grade || "—"}</span>
                        <span className="course-qp">
                          {course.grade && course.creditUnits
                            ? formatGpa(Number(course.creditUnits) * (DEFAULT_GRADE_SCALE.grades[course.grade] || 0))
                            : "—"}
                        </span>
                      </div>
                      <div className="course-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setEditingCourseId(course.id)}
                          aria-label={`Edit ${course.courseCode}`}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleRemoveCourse(course.id)}
                          aria-label={`Remove ${course.courseCode}`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <button
            className="btn btn-outline btn-full"
            onClick={addCourse}
          >
            + Add Course
          </button>
        </div>

        {deleteConfirmId && (
          <div className="modal-overlay" onClick={() => setDeleteConfirmId(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="modal-title">Delete Semester</h3>
              <p className="modal-text">
                This will permanently remove "{semester.academicSession} — {semester.level} — {semester.semesterName}" and all its courses.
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
                  onClick={handleDeleteSemester}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
