import { useState, useEffect } from "react";
import "./Dashboard.css";
import {
  DEFAULT_GRADE_SCALE,
} from "../../domain/grading/gradeScale.js";
import { calculateCumulativeSummary } from "../../domain/grading/cumulative.js";
import { identifyCarryovers } from "../../domain/carryover.js";
import { formatGpa, formatNumber } from "../../domain/grading/formatters.js";
import { loadAppData, saveAppData } from "../../data/storage/localStorageRepository.js";

export default function DashboardPage({ navigate }) {
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const data = loadAppData();
    setAppData(data);
    setLoading(false);
  }, []);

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

  const semesters = appData ? appData.semesters : [];
  const summary = calculateCumulativeSummary(semesters, DEFAULT_GRADE_SCALE);
  const carryovers = identifyCarryovers(semesters, DEFAULT_GRADE_SCALE);

  const handleDeleteSemester = (id) => {
    const next = {
      ...appData,
      semesters: semesters.filter((s) => s.id !== id),
    };
    saveData(next);
    setDeleteConfirmId(null);
    setMessage({ type: "success", text: "Semester deleted." });
  };

  if (loading) {
    return (
      <main className="page">
        <div className="page-container">
          <div className="empty-state">
            <div className="spinner" aria-hidden="true"></div>
            <p className="caption muted">Loading records...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page records-page" aria-label="My Records">
      <div className="page-container">
        <div className="page-header">
          <div className="page-heading">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/")}
              aria-label="Go back to homepage"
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
            <h1 className="page-title">My Records</h1>
            <p className="page-subtitle">
              Your saved academic records and cumulative CGPA.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/records/semesters/add")}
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

        <div className="dashboard-summary">
          <div className="summary-card card card-padded">
            <h2 className="summary-title">Current CGPA</h2>
            <div className="summary-result">
              <span className="summary-value">
                {formatGpa(summary.cgpa)}
              </span>
              <span className="summary-scale"> / 5.00</span>
            </div>
            <p className="summary-description">
              Cumulative across {summary.semesterCount} saved semester(s).
            </p>
          </div>

          <div className="summary-metrics">
            <div className="metric-card">
              <span className="metric-label">Total Credit Units</span>
              <span className="metric-value num">
                {formatNumber(summary.totalCreditUnits)}
              </span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Total Quality Points</span>
              <span className="metric-value num">
                {formatNumber(summary.totalQualityPoints)}
              </span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Completed Semesters</span>
              <span className="metric-value num">
                {formatNumber(summary.semesterCount)}
              </span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Outstanding Carryovers</span>
              <span
                className={`metric-value num ${carryovers.outstandingCount > 0 ? "carryover-count" : ""}`}
              >
                {formatNumber(carryovers.outstandingCount)}
              </span>
            </div>
          </div>
        </div>

        <div className="dashboard-sections">
          <section className="semesters-section" aria-label="Semesters">
            <div className="section-header">
              <h3 className="section-title">Saved Semesters</h3>
              <a
                href="/records/semesters"
                className="section-view-all"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/records/semesters");
                }}
              >
                View all
              </a>
            </div>

            {semesters.length === 0 ? (
              <div className="empty-state">
                <span className="caption muted">
                  No saved semesters yet. Add your first semester to begin
                  tracking your academic record.
                </span>
              </div>
            ) : (
              <ul className="semester-list">
                {semesters.slice(0, 5).map((semester) => {
                  const semSummary = calculateCumulativeSummary(
                    [semester],
                    DEFAULT_GRADE_SCALE
                  );
                  return (
                    <li key={semester.id} className="semester-item card card-padded">
                      <div className="semester-info">
                        <span className="semester-label">
                          {semester.academicSession} • {semester.level} • {semester.semesterName}
                        </span>
                        <div className="semester-meta">
                          <span className="semester-gpa">
                            GPA: {formatGpa(semSummary.gpa)}
                          </span>
                          <span className="semester-units">
                            {formatNumber(semSummary.totalCreditUnits)} units
                          </span>
                        </div>
                      </div>
                      <div className="semester-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            navigate(`/records/semesters/${semester.id}`)
                          }
                          aria-label={`View ${semester.semesterName} ${semester.academicSession}`}
                        >
                          View
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setDeleteConfirmId(semester.id)}
                          aria-label={`Delete ${semester.semesterName} ${semester.academicSession}`}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {semesters.length > 5 && (
              <p className="caption muted">
                {semesters.length - 5} more semester(s). View all to see the
                complete list.
              </p>
            )}
          </section>

          <section className="carryovers-section" aria-label="Carryovers">
            <div className="section-header">
              <h3 className="section-title">Carryover Tracking</h3>
              <a
                href="/records/carryovers"
                className="section-view-all"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/records/carryovers");
                }}
              >
                View all
              </a>
            </div>

            {carryovers.outstanding.length === 0 && carryovers.cleared.length === 0 ? (
              <div className="empty-state">
                <span className="caption muted">
                  No carryovers recorded. Carryovers appear when a course with
                  an F grade is saved.
                </span>
              </div>
            ) : (
              <ul className="carryover-list">
                {carryovers.outstanding.slice(0, 3).map((c) => (
                  <li key={c.id} className="carryover-item card card-padded">
                    <div className="carryover-info">
                      <span className="carryover-code">{c.courseCode}</span>
                      <span className="carryover-status outstanding">
                        Outstanding
                      </span>
                      <p className="carryover-detail">
                        {c.originalAcademicSession} • {c.originalLevel} • {c.originalSemesterName}
                      </p>
                    </div>
                    <div className="carryover-actions">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate("/records/carryovers")}
                        aria-label="View carryover details"
                      >
                        View
                      </button>
                    </div>
                  </li>
                ))}
                {carryovers.cleared.slice(0, 2).map((c) => (
                  <li key={c.id} className="carryover-item card card-padded">
                    <div className="carryover-info">
                      <span className="carryover-code">{c.courseCode}</span>
                      <span className="carryover-status cleared">Cleared</span>
                      <p className="carryover-detail">
                        Cleared in {c.repeatedBy?.semesterName} {c.repeatedBy?.academicSession}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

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
      </div>
    </main>
  );
}
