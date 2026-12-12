import { useState, useEffect } from "react";
import "./CarryoverTracker.css";
import {
  DEFAULT_GRADE_SCALE,
} from "../../domain/grading/gradeScale.js";
import { formatNumber } from "../../domain/grading/formatters.js";
import { loadAppData } from "../../data/storage/localStorageRepository.js";
import { identifyCarryovers } from "../../domain/carryover.js";

export default function CarryoverTrackerPage({ navigate }) {
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = loadAppData();
    setAppData(data);
    setLoading(false);
  }, []);

  const semesters = appData ? appData.semesters : [];
  const carryovers = identifyCarryovers(semesters, DEFAULT_GRADE_SCALE);

  if (loading) {
    return (
      <main className="page">
        <div className="page-container">
          <div className="empty-state">
            <div className="spinner" aria-hidden="true"></div>
            <p className="caption muted">Loading carryovers...</p>
          </div>
        </div>
      </main>
    );
  }

  const renderCarryoverSection = (title, carryoversList, emptyText, statusClass, statusLabel) => {
    if (carryoversList.length === 0) {
      return (
        <div className="carryover-section">
          <h3 className="section-title">{title}</h3>
          <div className="empty-state">
            <span className="caption muted">{emptyText}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="carryover-section">
        <h3 className="section-title">{title}</h3>
        <ul className="carryover-list">
          {carryoversList.map((c) => (
            <li key={c.id} className="carryover-item card card-padded">
              <div className="carryover-main">
                <div className="carryover-info">
                  <div className="carryover-code">{c.courseCode}</div>
                  {c.courseTitle && <div className="carryover-title">{c.courseTitle}</div>}
                  <div className="carryover-meta">
                    <span>{formatNumber(c.creditUnits)} units</span>
                    <span>{c.originalAcademicSession}</span>
                    <span>{c.originalLevel}</span>
                    <span>{c.originalSemesterName}</span>
                  </div>
                </div>
                <div className={`carryover-status-badge ${statusClass}`}>{statusLabel}</div>
                <div className="carryover-actions">
                  {c.allAttempts.length > 1 ? (
                    <span className="caption muted">
                      {c.allAttempts.length - 1} repeat attempt(s) — none passing yet
                    </span>
                  ) : (
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => navigate("/records/semesters")}
                      aria-label="Add repeat attempt"
                    >
                      Add Repeat Attempt
                    </button>
                  )}
                </div>
              </div>
              <div className="attempt-history">
                <h4 className="attempt-history-title">Attempt History</h4>
                <ul className="attempt-list">
                  {c.allAttempts.map((attempt) => (
                    <li
                      key={attempt.id}
                      className={`attempt-item ${attempt.grade === "F" ? "attempt-failed" : "attempt-passed"}`}
                    >
                      <span className="attempt-semester">
                        {attempt.academicSession} • {attempt.level} • {attempt.semesterName}
                      </span>
                      <span className={`attempt-grade grade-${attempt.grade}`}>
                        {attempt.grade}
                      </span>
                      {attempt.grade === "F" && (
                        <span className="attempt-label">Original F</span>
                      )}
                      {statusClass === "cleared" && attempt.id === c.repeatedBy?.id && (
                        <span className="attempt-label">Clearing Pass</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <main className="page carryover-page" aria-label="Carryover Tracker">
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
            <h1 className="page-title">Carryover Tracker</h1>
            <p className="page-subtitle">
              Track failed courses and their repeat attempts.
            </p>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => navigate("/records/semesters")}
          >
            All Semesters
          </button>
        </div>

        <div className="carryover-summary">
          <div className="summary-card card card-padded">
            <h2 className="summary-title">Carryover Status</h2>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-value">{carryovers.outstandingCount}</span>
                <span className="stat-label">Outstanding</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{carryovers.clearedCount}</span>
                <span className="stat-label">Cleared</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{carryovers.all.length}</span>
                <span className="stat-label">Total Failed Attempts</span>
              </div>
            </div>
          </div>
        </div>

        <div className="policy-note">
          <p className="caption muted">
            GradePoint counts every course attempt independently. A repeated
            course is a new attempt — the original F remains in the record and
            both attempts contribute to cumulative totals. Repeat policies may
            vary by institution.
          </p>
        </div>

        {renderCarryoverSection(
          "Outstanding Carryovers",
          carryovers.outstanding,
          "No outstanding carryovers. All failed courses have been cleared by a passing repeat attempt.",
          "outstanding",
          "Outstanding"
        )}

        {renderCarryoverSection(
          "Cleared Carryovers",
          carryovers.cleared,
          "No cleared carryovers yet. A carryover is cleared when a repeat attempt receives a passing grade.",
          "cleared",
          "Cleared"
        )}
      </div>
    </main>
  );
}
