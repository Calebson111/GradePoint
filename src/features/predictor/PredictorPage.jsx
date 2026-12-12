import { useState, useEffect } from "react";
import "./Predictor.css";
import {
  DEFAULT_GRADE_SCALE,
} from "../../domain/grading/gradeScale.js";
import { formatGpa, formatNumber } from "../../domain/grading/formatters.js";
import {
  calculateRequiredAverage,
  calculateProjectedCgpa,
  validatePredictionInputs,
  validateProjectionInputs,
  PREDICTION_SCENARIOS,
} from "../../domain/grading/predictions.js";
import { calculateCumulativeSummary } from "../../domain/grading/cumulative.js";
import { loadAppData } from "../../data/storage/localStorageRepository.js";

export default function PredictorPage({ navigate }) {
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [targetCgpa, setTargetCgpa] = useState("");
  const [remainingUnits, setRemainingUnits] = useState("");
  const [expectedFutureGpa, setExpectedFutureGpa] = useState("");
  const [manualQualityPoints, setManualQualityPoints] = useState("");
  const [manualCreditUnits, setManualCreditUnits] = useState("");
  const [useManualInput, setUseManualInput] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const data = loadAppData();
    setAppData(data);
    setLoading(false);
  }, []);

  const semesters = appData ? appData.semesters : [];
  const hasSavedRecords = semesters.length > 0;

  const savedCumulative = calculateCumulativeSummary(semesters, DEFAULT_GRADE_SCALE);

  const cumulative = useManualInput
    ? {
        totalCreditUnits: manualCreditUnits !== "" ? Number(manualCreditUnits) : 0,
        totalQualityPoints: manualQualityPoints !== "" ? Number(manualQualityPoints) : 0,
        cgpa:
          manualCreditUnits !== "" && manualQualityPoints !== ""
            ? Number(manualQualityPoints) / Number(manualCreditUnits)
            : null,
        semesterCount: 0,
      }
    : savedCumulative;

  const targetValidation = validatePredictionInputs(targetCgpa, remainingUnits);
  const projectionValidation = validateProjectionInputs(expectedFutureGpa, remainingUnits);

  const prediction = targetValidation.isValid
    ? calculateRequiredAverage(
        cumulative.totalQualityPoints,
        cumulative.totalCreditUnits,
        Number(targetCgpa),
        Number(remainingUnits),
        DEFAULT_GRADE_SCALE.maxGradePoint
      )
    : null;

  const projection = projectionValidation.isValid && remainingUnits !== ""
    ? calculateProjectedCgpa(
        cumulative.totalQualityPoints,
        cumulative.totalCreditUnits,
        Number(expectedFutureGpa) || 0,
        Number(remainingUnits) || 0,
        DEFAULT_GRADE_SCALE.maxGradePoint
      )
    : null;

  if (loading) {
    return (
      <main className="page">
        <div className="page-container">
          <div className="empty-state">
            <div className="spinner" aria-hidden="true"></div>
            <p className="caption muted">Loading predictor...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page predictor-page" aria-label="CGPA Predictor">
      <div className="page-container">
        <div className="page-header">
          <div className="page-heading">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/records")}
              aria-label="Go back to My Records"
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
            <h1 className="page-title">CGPA Predictor</h1>
            <p className="page-subtitle">
              Estimate your future academic outcomes.
            </p>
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

        {!hasSavedRecords && !useManualInput ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <h2 className="empty-title">No saved academic records</h2>
            <p className="empty-description">
              Enter your current quality points and credit units below to begin using the predictor.
            </p>
            <div className="input-source-toggle">
              <button
                className="btn btn-primary btn-full"
                onClick={() => setUseManualInput(true)}
              >
                Enter Current Totals Manually
              </button>
            </div>
            <div className="empty-actions">
              <button className="btn btn-outline btn-full" onClick={() => navigate("/records/semesters/add")}>
                Add First Semester
              </button>
              <button className="btn btn-outline btn-full" onClick={() => navigate("/quick-calculate")}>
                Quick Calculate
              </button>
            </div>
          </div>
        ) : (
          <>
            {useManualInput && (
              <div className="manual-input-section card card-padded">
                <h2 className="section-title">Current Academic Totals (Manual Entry)</h2>
                <p className="form-intro">
                  Enter your current total quality points and credit units.
                  These are used as the baseline for predictions and are
                  not saved to your academic records.
                </p>
                <div className="input-group">
                  <div className="field">
                    <label className="field-label">Current Total Quality Points</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={manualQualityPoints}
                      onChange={(e) => setManualQualityPoints(e.target.value)}
                      placeholder="e.g. 120"
                      aria-label="Current total quality points"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Current Total Credit Units</label>
                    <input
                      className="input"
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={manualCreditUnits}
                      onChange={(e) => setManualCreditUnits(e.target.value)}
                      placeholder="e.g. 30"
                      aria-label="Current total credit units"
                    />
                  </div>
                </div>
                <div className="manual-actions">
                  <button
                    className="btn btn-ghost"
                    onClick={() => setUseManualInput(false)}
                  >
                    Use Saved Records Instead
                  </button>
                </div>
              </div>
            )}

            <div className="current-standing">
              <h2 className="section-title">Current Academic Standing</h2>
              <div className="standing-grid">
                <div className="standing-card card card-padded">
                  <span className="standing-label">Current CGPA</span>
                  <span className="standing-value">{formatGpa(cumulative.cgpa)}</span>
                  <span className="standing-scale"> / 5.00</span>
                </div>
                <div className="standing-card card card-padded">
                  <span className="standing-label">Completed Credit Units</span>
                  <span className="standing-value num">{formatNumber(cumulative.totalCreditUnits)}</span>
                </div>
                <div className="standing-card card card-padded">
                  <span className="standing-label">Total Quality Points</span>
                  <span className="standing-value num">{formatNumber(cumulative.totalQualityPoints)}</span>
                </div>
                <div className="standing-card card card-padded">
                  <span className="standing-label">Source</span>
                  <span className="standing-value">
                    {useManualInput ? "Manual entry" : "Saved records"}
                  </span>
                </div>
              </div>
            </div>

            <div className="prediction-section">
              <h2 className="section-title">1. Target CGPA Prediction</h2>
              <p className="form-intro">
                Enter your target graduation CGPA and expected remaining credit
                units to find the average grade point you need across remaining units.
              </p>
              <div className="input-group">
                <div className="field">
                  <label className="field-label">Target CGPA</label>
                  <input
                    className={`input ${!targetValidation.isValid && targetCgpa !== "" ? "error" : ""}`}
                    type="number"
                    min="0"
                    max={DEFAULT_GRADE_SCALE.maxGradePoint}
                    step="0.01"
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(e.target.value)}
                    placeholder="e.g. 4.50"
                    aria-label="Target CGPA"
                  />
                  {!targetValidation.isValid && targetCgpa !== "" && (
                    <span className="field-error">{targetValidation.errors[0]}</span>
                  )}
                </div>
                <div className="field">
                  <label className="field-label">Remaining Credit Units</label>
                  <input
                    className={`input ${!targetValidation.isValid && remainingUnits !== "" ? "error" : ""}`}
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={remainingUnits}
                    onChange={(e) => setRemainingUnits(e.target.value)}
                    placeholder="e.g. 30"
                    aria-label="Remaining credit units"
                  />
                  {!targetValidation.isValid && remainingUnits !== "" && (
                    <span className="field-error">{targetValidation.errors[0]}</span>
                  )}
                </div>
              </div>

              {prediction && (
                <div className="prediction-result">
                  <div className="result-card card card-padded">
                    <h3 className="result-title">Required Average Grade Point</h3>
                    <div className="result-value-container">
                      <span className="result-value">
                        {prediction.isAlreadyAchieved
                          ? "Already achieved"
                          : formatGpa(prediction.requiredAverage)}
                      </span>
                      <span className="result-scale"> / {DEFAULT_GRADE_SCALE.maxGradePoint}</span>
                    </div>
                    <div className="result-meta">
                      <span className="meta-label">Target CGPA:</span>
                      <span className="meta-value">{formatGpa(Number(targetCgpa))}</span>
                    </div>
                    <div className="result-meta">
                      <span className="meta-label">Remaining units:</span>
                      <span className="meta-value">{formatNumber(Number(remainingUnits))}</span>
                    </div>
                    <div className="feasibility">
                      {prediction.isAlreadyAchieved ? (
                        <span className="feasibility-badge feasibility-achieved">
                          Target already exceeded
                        </span>
                      ) : prediction.isReachable ? (
                        <span className="feasibility-badge feasibility-reachable">
                          Target is reachable
                        </span>
                      ) : (
                        <span className="feasibility-badge feasibility-unreachable">
                          Not achievable above {DEFAULT_GRADE_SCALE.maxGradePoint}.0
                        </span>
                      )}
                    </div>
                    <p className="result-explanation">
                      {prediction.isAlreadyAchieved
                        ? "Your current CGPA already exceeds this target."
                        : prediction.isReachable
                          ? `You need to average approximately ${formatGpa(prediction.requiredAverage)} across your remaining ${formatNumber(Number(remainingUnits))} credit units to reach a ${formatGpa(Number(targetCgpa))} CGPA.`
                          : `Reaching ${formatGpa(Number(targetCgpa))} would require an average above ${DEFAULT_GRADE_SCALE.maxGradePoint}.0 across your remaining units, which is not achievable on the 5.0 scale.`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="projection-section">
              <h2 className="section-title">2. Projected Graduation CGPA</h2>
              <p className="form-intro">
                Enter an expected future GPA to estimate your final CGPA at graduation.
              </p>
              <div className="input-group">
                <div className="field">
                  <label className="field-label">Expected Future GPA</label>
                  <input
                    className={`input ${!projectionValidation.isValid && expectedFutureGpa !== "" ? "error" : ""}`}
                    type="number"
                    min="0"
                    max={DEFAULT_GRADE_SCALE.maxGradePoint}
                    step="0.01"
                    value={expectedFutureGpa}
                    onChange={(e) => setExpectedFutureGpa(e.target.value)}
                    placeholder="e.g. 4.00"
                    aria-label="Expected future GPA"
                  />
                  {!projectionValidation.isValid && expectedFutureGpa !== "" && (
                    <span className="field-error">{projectionValidation.errors[0]}</span>
                  )}
                </div>
                <div className="field">
                  <label className="field-label">Remaining Credit Units</label>
                  <input
                    className={`input ${!projectionValidation.isValid && remainingUnits === "" ? "error" : ""}`}
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={remainingUnits}
                    onChange={(e) => setRemainingUnits(e.target.value)}
                    placeholder="e.g. 30"
                    aria-label="Remaining credit units"
                  />
                </div>
              </div>

              {projection && (
                <div className="projection-result">
                  <div className="result-card card card-padded">
                    <h3 className="result-title">Estimated Final CGPA</h3>
                    <div className="result-value-container">
                      <span className="result-value">{formatGpa(projection.projectedCgpa)}</span>
                      <span className="result-scale"> / {DEFAULT_GRADE_SCALE.maxGradePoint}</span>
                    </div>
                    <div className="result-meta">
                      <span className="meta-label">Expected future GPA:</span>
                      <span className="meta-value">{formatGpa(Number(expectedFutureGpa) || 0)}</span>
                    </div>
                    <div className="result-meta">
                      <span className="meta-label">Current CGPA:</span>
                      <span className="meta-value">{formatGpa(cumulative.cgpa)}</span>
                    </div>
                    <div className="result-meta">
                      <span className="meta-label">Difference:</span>
                      <span className={`meta-value ${projection.projectedCgpa >= cumulative.cgpa ? "meta-positive" : "meta-negative"}`}>
                        {formatGpa(projection.projectedCgpa - cumulative.cgpa)}
                      </span>
                    </div>
                    <p className="result-explanation">
                      Based on your current {formatNumber(cumulative.totalQualityPoints)} quality points over
                      {formatNumber(cumulative.totalCreditUnits)} units, plus
                      {formatNumber(Number(remainingUnits))} remaining units at an average of
                      {formatGpa(Number(expectedFutureGpa) || 0)}.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="scenarios-section">
              <h2 className="section-title">Prediction Scenarios</h2>
              <p className="form-intro">
                Illustrative estimates, not guarantees. Each assumes a consistent
                average grade point across your remaining credit units.
              </p>
              <div className="scenario-grid">
                {PREDICTION_SCENARIOS.map((scenario) => {
                  const proj = remainingUnits !== ""
                    ? calculateProjectedCgpa(
                        cumulative.totalQualityPoints,
                        cumulative.totalCreditUnits,
                        scenario.expectedGpa,
                        Number(remainingUnits),
                        DEFAULT_GRADE_SCALE.maxGradePoint
                      )
                    : null;
                  return (
                    <div key={scenario.id} className="scenario-card card card-padded">
                      <div className="scenario-header">
                        <span className="scenario-name">{scenario.label}</span>
                        <span className="scenario-gpa">{formatGpa(scenario.expectedGpa)}</span>
                      </div>
                      <p className="scenario-description">{scenario.description}</p>
                      {proj && remainingUnits !== "" ? (
                        <div className="scenario-result">
                          <span className="scenario-label">Projected CGPA:</span>
                          <span className="scenario-value">{formatGpa(proj.projectedCgpa)}</span>
                        </div>
                      ) : (
                        <div className="scenario-result">
                          <span className="scenario-label">Enter remaining units</span>
                          <span className="scenario-value muted">—</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="scenario-disclaimer caption muted">
                Scenarios are estimates based on your academic standing and assumed
                future performance. Actual results will depend on your grades.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
