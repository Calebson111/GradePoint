import { getGradePoint } from "./gradeScale.js";

export function calculateCumulativeSummary(semesters, gradeScale) {
  const allAttempts = semesters.flatMap((semester) =>
    semester.courses || []
  );

  const validAttempts = allAttempts.filter((course) =>
    isCompleteAndValid(course, gradeScale)
  );

  const totalCreditUnits = validAttempts.reduce((sum, course) => {
    const units = toNumericUnits(course.creditUnits);
    return sum + (units ?? 0);
  }, 0);

  const totalQualityPoints = validAttempts.reduce((sum, course) => {
    const units = toNumericUnits(course.creditUnits);
    const qp = units * (getGradePoint(course.grade, gradeScale) ?? 0);
    return sum + qp;
  }, 0);

  const cgpa =
    totalCreditUnits > 0 ? totalQualityPoints / totalCreditUnits : null;

  return {
    totalCreditUnits,
    totalQualityPoints,
    cgpa,
    totalAttempts: validAttempts.length,
    semesterCount: semesters.length,
  };
}

function toNumericUnits(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function isCompleteAndValid(course, gradeScale) {
  const units = toNumericUnits(course.creditUnits);
  return (
    units !== null &&
    course.grade !== null &&
    course.grade !== undefined &&
    course.grade !== "" &&
    getGradePoint(course.grade, gradeScale) !== null
  );
}
