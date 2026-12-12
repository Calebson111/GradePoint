import { useState } from "react";
import "./QuickCalculator.css";
import {
  DEFAULT_GRADE_SCALE,
  VALID_GRADES,
} from "../../domain/grading/gradeScale.js";
import {
  calculateSemesterSummary,
  calculateQuickCgpa,
} from "../../domain/grading/calculations.js";
import { formatGpa, formatNumber } from "../../domain/grading/formatters.js";
import { validateCourse, validatePreviousInputs } from "../../domain/validation.js";
import { loadAppData, saveAppData } from "../../data/storage/localStorageRepository.js";

const INITIAL_COURSE_DATA = {
  courseCode: "",
  courseTitle: "",
  creditUnits: "",
  grade: "",
};

const newCourse = () => ({
  id: crypto.randomUUID?.() || `course-${Date.now()}`,
  ...INITIAL_COURSE_DATA,
});

export default function QuickCalculatorPage({ navigate }) {
  const [mode, setMode] = useState("gpa"); // "gpa" or "cgpa"
  const [courses, setCourses] = useState([newCourse()]);
  const [previousQualityPoints, setPreviousQualityPoints] = useState("");
  const [previousCreditUnits, setPreviousCreditUnits] = useState("");
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveMetadata, setSaveMetadata] = useState({
    academicSession: "",
    level: "",
    semesterName: "",
  });
  const [saveMessage, setSaveMessage] = useState(null);

  const addCourse = () => {
    setCourses([...courses, newCourse()]);
    setUnsavedChanges(true);
  };

  const removeCourse = (id) => {
    setCourses(courses.filter((c) => c.id !== id));
    setUnsavedChanges(true);
  };

  const updateCourse = (id, field, value) => {
    setCourses(
      courses.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      )
    );
    setUnsavedChanges(true);
  };

  const resetCalculator = () => {
    if (
      unsavedChanges &&
      !window.confirm(
        "Unsaved changes will be lost. Are you sure you want to reset?"
      )
    ) {
      return;
    }
    setCourses([newCourse()]);
    setPreviousQualityPoints("");
    setPreviousCreditUnits("");
    setUnsavedChanges(false);
  };

  const gradeOptions = VALID_GRADES.map((g) => ({
    value: g,
    label: g,
    points: DEFAULT_GRADE_SCALE.grades[g],
  }));

  const currentSummary = calculateSemesterSummary(courses, DEFAULT_GRADE_SCALE);

  let result;
  let resultLabel;
  if (mode === "cgpa") {
    const prevQP =
      previousQualityPoints === "" || previousQualityPoints === null
        ? 0
        : Number(previousQualityPoints);
    const prevCU =
      previousCreditUnits === "" || previousCreditUnits === null
        ? 0
        : Number(previousCreditUnits);

    const prevErrors = validatePreviousInputs(
      previousQualityPoints,
      previousCreditUnits
    );

    result = calculateQuickCgpa(
      prevErrors.isValid ? prevQP : 0,
      prevErrors.isValid ? prevCU : 0,
      courses,
      DEFAULT_GRADE_SCALE
    );
    resultLabel = "Current CGPA";
  } else {
    result = currentSummary;
    resultLabel = "Semester GPA";
  }

  const hasValidCourses = result.validCourseCount > 0;
  const showResult = hasValidCourses || result.totalCreditUnits > 0;

  const validCourseCountForSave = courses.filter((c) =>
    validateCourse(c).isValid
  ).length;
  const hasFullyValidCourses = validCourseCountForSave > 0;

  const handleSaveResult = () => {
    if (!hasFullyValidCourses) {
      alert("Please add at least one valid course before saving.");
      return;
    }
    setSaveModalOpen(true);
  };

  const handleSaveToRecords = () => {
    if (!saveMetadata.academicSession || !saveMetadata.level || !saveMetadata.semesterName) {
      setSaveMessage({ type: "error", text: "Please fill in all metadata fields." });
      return;
    }

    const validCourses = courses.filter((c) => validateCourse(c).isValid);

    const appData = loadAppData();

    const duplicate = appData.semesters.find(
      (s) =>
        s.academicSession === saveMetadata.academicSession &&
        s.level === saveMetadata.level &&
        s.semesterName === saveMetadata.semesterName
    );

    if (duplicate) {
      setSaveMessage({
        type: "error",
        text: "A semester with this session, level, and semester already exists.",
      });
      return;
    }

    const semester = {
      id: crypto.randomUUID?.() || `semester-${Date.now()}`,
      academicSession: saveMetadata.academicSession,
      level: saveMetadata.level,
      semesterName: saveMetadata.semesterName,
      courses: validCourses.map((c) => ({
        ...c,
        gradePoint: DEFAULT_GRADE_SCALE.grades[c.grade] ?? 0,
        qualityPoints:
          (DEFAULT_GRADE_SCALE.grades[c.grade] ?? 0) *
          (typeof c.creditUnits === "string" ? Number(c.creditUnits) : c.creditUnits),
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const next = {
      ...appData,
      semesters: [...appData.semesters, semester],
    };

    const result = saveAppData(next);
    if (!result.success) {
      setSaveMessage({
        type: "error",
        text: "Failed to save to localStorage. Storage may be full or unavailable.",
      });
      return;
    }

    setSaveModalOpen(false);
    setSaveMetadata({ academicSession: "", level: "", semesterName: "" });
    setSaveMessage({ type: "success", text: "Result saved to My Records." });
    setUnsavedChanges(false);
    navigate("/records");
  };

  return (
    <>
    <main className="page calculator-page" aria-label="Quick Calculator">
      <div className="page-container">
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
          <div className="page-title-wrapper">
            <h1 className="page-title">Quick Calculator</h1>
            <p className="page-subtitle">
              One-off GPA and CGPA calculation. No account required.
            </p>
          </div>
        </div>

        <div className="calculator-body">
          <section className="calculator-result-section" aria-label="Results">
            <div className="result-card card card-padded">
              <div className="result-header">
                <h2 className="result-title">{resultLabel}</h2>
                {mode === "cgpa" && previousCreditUnits !== "" && Number(previousCreditUnits) > 0 && (
                  <span className="result-badge info">
                    Includes previous record
                  </span>
                )}
                {!hasValidCourses && (
                  <span className="result-badge warning">
                    Add valid courses to see result
                  </span>
                )}
              </div>

              {showResult ? (
                <>
                  <div className="result-main">
                    <div className="result-value-container">
                      <span className="result-value">
                        {result.cgpa !== undefined
                          ? formatGpa(result.cgpa)
                          : formatGpa(result.gpa)}
                      </span>
                      <span className="result-scale"> / 5.00</span>
                    </div>
                    <p className="result-description">
                      {mode === "cgpa"
                        ? "Your cumulative grade point average"
                        : "Your semester grade point average"}
                    </p>
                  </div>

                  <div className="result-metrics">
                    <div className="metric-card">
                      <span className="metric-label">Total Credit Units</span>
                      <span className="metric-value num">
                        {formatNumber(result.totalCreditUnits)}
                      </span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Total Quality Points</span>
                      <span className="metric-value num">
                        {formatNumber(result.totalQualityPoints)}
                      </span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Valid Courses</span>
                      <span className="metric-value num">
                        {formatNumber(result.validCourseCount)}
                      </span>
                    </div>
                    {result.incompleteCourseCount > 0 && (
                      <div className="metric-card">
                        <span className="metric-label">Incomplete Rows</span>
                        <span className="metric-value num" style={{ color: "var(--color-text-muted)" }}>
                          {formatNumber(result.incompleteCourseCount)}
                        </span>
                      </div>
                    )}
                  </div>

                  {mode === "cgpa" && previousCreditUnits !== "" && (
                    <div className="cgpa-breakdown card card-borderless card-padded" style={{ marginTop: "var(--space-4)" }}>
                      <h4 className="section-title">CGPA Breakdown</h4>
                      <div className="breakdown-items">
                        <div className="breakdown-item">
                          <span className="breakdown-label">Previous Quality Points</span>
                          <span className="breakdown-value num">{formatNumber(
                            previousQualityPoints === "" ? 0 : Number(previousQualityPoints)
                          )}</span>
                        </div>
                        <div className="breakdown-item">
                          <span className="breakdown-label">Previous Credit Units</span>
                          <span className="breakdown-value num">{formatNumber(
                            previousCreditUnits === "" ? 0 : Number(previousCreditUnits)
                          )}</span>
                        </div>
                        <div className="breakdown-item">
                          <span className="breakdown-label">Current Semester Quality Points</span>
                          <span className="breakdown-value num">{formatNumber(currentSummary.totalQualityPoints)}</span>
                        </div>
                        <div className="breakdown-item">
                          <span className="breakdown-label">Current Semester Credit Units</span>
                          <span className="breakdown-value num">{formatNumber(currentSummary.totalCreditUnits)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-state">
                  <span className="caption muted">
                    Enter at least one course with valid credit units and a grade
                    to see your result.
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="calculator-form-section" aria-label="Course entry">
            <div className="mode-switch" role="radiogroup" aria-label="Calculation mode">
              <button
                className={`mode-btn ${mode === "gpa" ? "active" : ""}`}
                onClick={() => setMode("gpa")}
                role="radio"
                aria-checked={mode === "gpa"}
              >
                Semester GPA
              </button>
              <button
                className={`mode-btn ${mode === "cgpa" ? "active" : ""}`}
                onClick={() => setMode("cgpa")}
                role="radio"
                aria-checked={mode === "cgpa"}
              >
                CGPA
              </button>
            </div>

            {mode === "cgpa" && (
              <div className="prior-records">
                <h3 className="section-title">Previous Academic Record</h3>
                <p className="caption muted">
                  Enter your cumulative totals before this semester.
                </p>
                <div className="input-group">
                  <div className="field">
                    <label className="field-label">Previous Total Quality Points</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={previousQualityPoints}
                      onChange={(e) =>
                        setPreviousQualityPoints(e.target.value)
                      }
                      placeholder="0"
                      aria-label="Previous total quality points"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Previous Total Credit Units</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={previousCreditUnits}
                      onChange={(e) => setPreviousCreditUnits(e.target.value)}
                      placeholder="0"
                      aria-label="Previous total credit units"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="course-list-scroll">
              <div className="course-list" aria-label="Courses">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className={`course-row card card-padded ${
                      !validateCourse(course).isValid &&
                      (course.creditUnits !== "" || course.grade !== "")
                        ? "course-row-invalid"
                        : ""
                    }`}
                  >
                    <div className="course-inputs">
                      <div className="field compact">
                        <label className="field-label">Course Code</label>
                        <input
                          className="input"
                          type="text"
                          value={course.courseCode}
                          onChange={(e) =>
                            updateCourse(course.id, "courseCode", e.target.value)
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
                            updateCourse(course.id, "courseTitle", e.target.value)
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
                            updateCourse(course.id, "creditUnits", e.target.value)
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
                            updateCourse(course.id, "grade", e.target.value)
                          }
                          aria-label="Grade"
                        >
                          <option value="">Select grade</option>
                          {gradeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label} ({opt.points})
                            </option>
                          ))}
                        </select>
                        {!course.grade && course.creditUnits !== "" && (
                          <span className="field-error">Please select a grade</span>
                        )}
                      </div>
                      <button
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => removeCourse(course.id)}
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
                    {(!validateCourse(course).isValid &&
                      (course.creditUnits !== "" || course.grade !== "")) && (
                      <div className="row-validation">
                        <span className="caption muted">Incomplete row — not counted in result</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              className="btn btn-outline btn-full"
              onClick={addCourse}
            >
              + Add Course
            </button>

            <div className="calculator-actions">
              <button
                className="btn btn-secondary"
                onClick={resetCalculator}
                disabled={!unsavedChanges && courses.length <= 1}
              >
                Reset
              </button>
              <button
                className="btn btn-primary btn-full"
                onClick={handleSaveResult}
              >
                Save Result (Optional)
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>

    {saveModalOpen && (
      <div className="modal-overlay" onClick={() => setSaveModalOpen(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title">Save Result to My Records</h3>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSaveModalOpen(false)}
              aria-label="Close"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="modal-body">
            <p className="caption muted">
              Save this calculation as a semester in My Records. Academic
              metadata is required for saved records.
            </p>
            {saveMessage && (
              <div className={`alert alert-${saveMessage.type}`} role="alert">
                <span className="alert-text">{saveMessage.text}</span>
                <button
                  className="alert-dismiss"
                  onClick={() => setSaveMessage(null)}
                  aria-label="Dismiss message"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            )}
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Academic Session</label>
                <input
                  className="input"
                  type="text"
                  value={saveMetadata.academicSession}
                  onChange={(e) =>
                    setSaveMetadata({ ...saveMetadata, academicSession: e.target.value })
                  }
                  placeholder="e.g. 2026/2027"
                  aria-label="Academic session"
                />
              </div>
              <div className="field">
                <label className="field-label">Level</label>
                <select
                  className="select"
                  value={saveMetadata.level}
                  onChange={(e) =>
                    setSaveMetadata({ ...saveMetadata, level: e.target.value })
                  }
                  aria-label="Academic level"
                >
                  <option value="">Select level</option>
                  <option value="100L">100L</option>
                  <option value="200L">200L</option>
                  <option value="300L">300L</option>
                  <option value="400L">400L</option>
                  <option value="500L">500L</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Semester</label>
                <select
                  className="select"
                  value={saveMetadata.semesterName}
                  onChange={(e) =>
                    setSaveMetadata({ ...saveMetadata, semesterName: e.target.value })
                  }
                  aria-label="Semester name"
                >
                  <option value="">Select semester</option>
                  <option value="First Semester">First Semester</option>
                  <option value="Second Semester">Second Semester</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button
              className="btn btn-ghost"
              onClick={() => setSaveModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSaveToRecords}
            >
              Save to My Records
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
