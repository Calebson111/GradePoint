const DEFAULT_MAX_GRADE_POINT = 5;

export function calculateRequiredAverage(
  currentQualityPoints,
  currentCreditUnits,
  targetCgpa,
  remainingUnits,
  maxGradePoint = DEFAULT_MAX_GRADE_POINT
) {
  const Q = Number(currentQualityPoints) || 0;
  const U = Number(currentCreditUnits) || 0;
  const T = Number(targetCgpa);
  const R = Number(remainingUnits);

  if (!Number.isFinite(Q) || Q < 0) return null;
  if (!Number.isFinite(U) || U < 0) return null;
  if (!Number.isFinite(T) || T < 0) return null;
  if (!Number.isFinite(R) || R <= 0) return null;
  if (!Number.isFinite(maxGradePoint) || maxGradePoint <= 0) return null;

  const requiredAverage = ((T * (U + R)) - Q) / R;

  return {
    requiredAverage,
    maxGradePoint,
    isReachable: requiredAverage <= maxGradePoint,
    isAlreadyAchieved: requiredAverage < 0,
    targetAboveScale: T > maxGradePoint,
  };
}

export function calculateProjectedCgpa(
  currentQualityPoints,
  currentCreditUnits,
  expectedFutureGpa,
  remainingUnits,
  maxGradePoint = DEFAULT_MAX_GRADE_POINT
) {
  const Q = Number(currentQualityPoints) || 0;
  const U = Number(currentCreditUnits) || 0;
  const E = Number(expectedFutureGpa);
  const R = Number(remainingUnits);

  if (!Number.isFinite(Q) || Q < 0) return null;
  if (!Number.isFinite(U) || U < 0) return null;
  if (!Number.isFinite(E) || E < 0) return null;
  if (!Number.isFinite(R) || R < 0) return null;

  const totalUnits = U + R;
  if (totalUnits <= 0) return null;

  let projected = (Q + E * R) / totalUnits;

  if (projected > maxGradePoint) projected = maxGradePoint;
  if (projected < 0) projected = 0;

  return {
    projectedCgpa: projected,
    maxGradePoint,
    cappedAtMax: projected === maxGradePoint && (Q + E * R) / totalUnits > maxGradePoint,
  };
}

export function validatePredictionInputs(targetCgpa, remainingUnits, maxGradePoint = DEFAULT_MAX_GRADE_POINT) {
  const errors = [];

  if (
    targetCgpa === null ||
    targetCgpa === undefined ||
    targetCgpa === "" ||
    !Number.isFinite(Number(targetCgpa)) ||
    Number(targetCgpa) < 0
  ) {
    errors.push("Target CGPA must be zero or greater");
  } else if (Number(targetCgpa) > maxGradePoint) {
    errors.push(`Target CGPA cannot exceed ${maxGradePoint}`);
  }

  if (
    remainingUnits === null ||
    remainingUnits === undefined ||
    remainingUnits === "" ||
    !Number.isFinite(Number(remainingUnits)) ||
    Number(remainingUnits) <= 0
  ) {
    errors.push("Remaining credit units must be a positive number");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateProjectionInputs(expectedFutureGpa, remainingUnits, maxGradePoint = DEFAULT_MAX_GRADE_POINT) {
  const errors = [];

  if (
    expectedFutureGpa === null ||
    expectedFutureGpa === undefined ||
    expectedFutureGpa === "" ||
    !Number.isFinite(Number(expectedFutureGpa)) ||
    Number(expectedFutureGpa) < 0
  ) {
    errors.push("Expected future GPA must be zero or greater");
  } else if (Number(expectedFutureGpa) > maxGradePoint) {
    errors.push(`Expected future GPA cannot exceed ${maxGradePoint}`);
  }

  if (
    remainingUnits === null ||
    remainingUnits === undefined ||
    remainingUnits === "" ||
    !Number.isFinite(Number(remainingUnits)) ||
    Number(remainingUnits) < 0
  ) {
    errors.push("Remaining credit units must be zero or greater");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export const PREDICTION_SCENARIOS = [
  {
    id: "low",
    label: "Low performance",
    expectedGpa: 1.0,
    description: "Mostly D and E grades with some F",
  },
  {
    id: "moderate",
    label: "Moderate performance",
    expectedGpa: 3.0,
    description: "Mostly C grades with some B",
  },
  {
    id: "high",
    label: "High performance",
    expectedGpa: 4.5,
    description: "Mostly A and B grades",
  },
];
