import { getGradePoint } from "./grading/gradeScale.js";
import { toNumericUnits } from "./grading/calculations.js";

const PASSING_GRADES = ["A", "B", "C", "D", "E"];

export function identifyCarryovers(semesters, _gradeScale) {
  const allAttempts = semesters.flatMap((semester) =>
    (semester.courses || []).map((course) => ({
      ...course,
      semesterId: semester.id,
      semesterName: semester.semesterName,
      academicSession: semester.academicSession,
      level: semester.level,
    }))
  );

  const failedAttempts = allAttempts.filter(
    (course) => course.grade === "F" && isCompleteAndValid(course)
  );

  const carryovers = failedAttempts.map((failed) => {
    const courseCode = failed.courseCode;

    const repeatAttempts = allAttempts.filter(
      (course) =>
        course.courseCode === courseCode &&
        course.id !== failed.id &&
        isCompleteAndValid(course)
    );

    const passingRepeat = repeatAttempts.find(
      (course) => PASSING_GRADES.includes(course.grade)
    );

    const status = passingRepeat ? "cleared" : "outstanding";

    return {
      id: failed.id,
      courseCode: failed.courseCode,
      courseTitle: failed.courseTitle,
      creditUnits: failed.creditUnits,
      originalGrade: failed.grade,
      originalSemesterId: failed.semesterId,
      originalSemesterName: failed.semesterName,
      originalAcademicSession: failed.academicSession,
      originalLevel: failed.level,
      status,
      repeatedBy: passingRepeat
        ? {
            id: passingRepeat.id,
            grade: passingRepeat.grade,
            semesterId: passingRepeat.semesterId,
            semesterName: passingRepeat.semesterName,
            academicSession: passingRepeat.academicSession,
            level: passingRepeat.level,
          }
        : null,
      allAttempts: [failed, ...repeatAttempts],
    };
  });

  const outstanding = carryovers.filter((c) => c.status === "outstanding");
  const cleared = carryovers.filter((c) => c.status === "cleared");

  return {
    all: carryovers,
    outstanding,
    cleared,
    outstandingCount: outstanding.length,
    clearedCount: cleared.length,
  };
}

function isCompleteAndValid(course) {
  const units = toNumericUnits(course.creditUnits);
  return (
    units !== null &&
    course.grade !== null &&
    course.grade !== undefined &&
    course.grade !== "" &&
    getGradePoint(course.grade) !== null
  );
}
