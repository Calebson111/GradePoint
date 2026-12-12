import { getGradePoint } from "./gradeScale.js";

export function calculateCourseQualityPoints(creditUnits, grade, gradeScale) {
  const gradePoint = getGradePoint(grade, gradeScale);
  if (gradePoint === null) return null;
  return creditUnits * gradePoint;
}

export function calculateSemesterSummary(courses, gradeScale) {
  const validCourses = courses.filter((course) =>
    isCompleteAndValid(course, gradeScale)
  );

  const totalCreditUnits = validCourses.reduce((sum, course) => {
    const units = toNumericUnits(course.creditUnits);
    return sum + (units ?? 0);
  }, 0);

  const totalQualityPoints = validCourses.reduce((sum, course) => {
    const units = toNumericUnits(course.creditUnits);
    const qp = calculateCourseQualityPoints(units, course.grade, gradeScale);
    return sum + (qp ?? 0);
  }, 0);

  const gpa =
    totalCreditUnits > 0 ? totalQualityPoints / totalCreditUnits : null;

  return {
    totalCreditUnits,
    totalQualityPoints,
    gpa,
    validCourseCount: validCourses.length,
    incompleteCourseCount: courses.length - validCourses.length,
  };
}

export function calculateQuickCgpa(
  previousQualityPoints,
  previousCreditUnits,
  courses,
  gradeScale
) {
  const current = calculateSemesterSummary(courses, gradeScale);

  const combinedQualityPoints =
    previousQualityPoints + current.totalQualityPoints;
  const combinedCreditUnits = previousCreditUnits + current.totalCreditUnits;

  const cgpa =
    combinedCreditUnits > 0
      ? combinedQualityPoints / combinedCreditUnits
      : null;

  return {
    totalCreditUnits: combinedCreditUnits,
    totalQualityPoints: combinedQualityPoints,
    cgpa,
    validCourseCount: current.validCourseCount,
    incompleteCourseCount: current.incompleteCourseCount,
    previousCreditUnits,
    previousQualityPoints,
  };
}

export function toNumericUnits(value) {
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
