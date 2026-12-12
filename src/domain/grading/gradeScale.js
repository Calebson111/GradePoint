export const DEFAULT_GRADE_SCALE = {
  id: "nigeria-5-point-default",
  name: "5.0 Scale",
  maxGradePoint: 5,
  grades: {
    A: 5,
    B: 4,
    C: 3,
    D: 2,
    E: 1,
    F: 0,
  },
};

export const VALID_GRADES = ["A", "B", "C", "D", "E", "F"];

export function getGradePoint(grade, gradeScale = DEFAULT_GRADE_SCALE) {
  return gradeScale.grades[grade] ?? null;
}
