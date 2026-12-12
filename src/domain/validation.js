import { VALID_GRADES } from "./grading/gradeScale.js";

export function validateCourse(course) {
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

  if (!course.grade || !VALID_GRADES.includes(course.grade)) {
    errors.push("Please select a valid grade");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validatePreviousInputs(qualityPoints, creditUnits) {
  const errors = [];

  if (
    qualityPoints !== null &&
    qualityPoints !== undefined &&
    qualityPoints !== "" &&
    (!Number.isFinite(Number(qualityPoints)) || Number(qualityPoints) < 0)
  ) {
    errors.push("Previous quality points must be zero or greater");
  }

  if (
    creditUnits !== null &&
    creditUnits !== undefined &&
    creditUnits !== "" &&
    (!Number.isFinite(Number(creditUnits)) || Number(creditUnits) < 0)
  ) {
    errors.push("Previous credit units must be zero or greater");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
