# GradePoint — Software Design Document (SSD)

**Version:** 1.0  
**Architecture:** Client-side single-page application  
**Stack:** React + JavaScript + Vite

## 1. Architecture overview

GradePoint is a browser-based application. Version 1 has no backend and no authentication.

### 1.1 High-level structure

```text
Browser
└── GradePoint React Application
    ├── Public Experience
    │   ├── Homepage
    │   └── Quick Calculator
    ├── Saved Academic Experience
    │   ├── Dashboard
    │   ├── Semesters
    │   ├── Semester Details
    │   ├── Carryover Tracker
    │   ├── CGPA Predictor
    │   ├── What-if Simulator
    │   ├── Reports
    │   └── Settings
    ├── Domain / Calculation Layer
    │   ├── Grade Scale
    │   ├── GPA and CGPA Calculations
    │   ├── Carryover Rules
    │   └── Prediction Calculations
    ├── Data Layer
    │   ├── LocalStorage Repository
    │   ├── JSON Import / Export
    │   └── PDF Report Generation
    └── Browser LocalStorage
```

### 1.2 Architectural principles

- Keep calculation logic independent of React.
- Treat saved course attempts as the source of truth.
- Derive semester GPA and cumulative CGPA from course attempts.
- Do not store derived totals as the only source of truth.
- Keep temporary Quick Calculate data separate from saved records.
- Use reusable components and consistent design tokens.
- Keep dependencies minimal; do not add a backend in Version 1.

## 2. Recommended project structure

```text
gradepoint/
├── public/
│   ├── favicon.svg
│   └── assets/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers/
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── forms/
│   │   ├── courses/
│   │   ├── results/
│   │   ├── charts/
│   │   └── feedback/
│   ├── features/
│   │   ├── home/
│   │   ├── quick-calculator/
│   │   ├── dashboard/
│   │   ├── academic-records/
│   │   ├── carryovers/
│   │   ├── predictor/
│   │   ├── what-if/
│   │   ├── reports/
│   │   └── settings/
│   ├── domain/
│   │   ├── grading/
│   │   │   ├── gradeScale.js
│   │   │   ├── calculations.js
│   │   │   ├── predictions.js
│   │   │   └── formatters.js
│   │   └── validation/
│   ├── data/
│   │   ├── storage/
│   │   │   ├── localStorageRepository.js
│   │   │   └── storageKeys.js
│   │   └── backup/
│   │       ├── exportBackup.js
│   │       └── importBackup.js
│   ├── hooks/
│   ├── styles/
│   │   ├── globals.css
│   │   └── tokens.css
│   ├── utils/
│   └── main.jsx
├── tests/
│   ├── calculations/
│   ├── storage/
│   └── import-export/
├── docs/
├── index.html
├── package.json
└── vite.config.js
```

The coding agent may adjust filenames where necessary, but must preserve the separation of concerns.

## 3. Routes and page responsibilities

Recommended routing (React Router or equivalent):

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Brand introduction and primary navigation |
| `/quick-calculate` | Quick Calculator | One-off GPA/CGPA calculation |
| `/records` | Dashboard | Saved academic overview |
| `/records/semesters` | Semester List | List and manage semesters |
| `/records/semesters/:semesterId` | Semester Detail | Courses and semester result |
| `/records/carryovers` | Carryover Tracker | Failed and repeated attempts |
| `/predictor` | CGPA Predictor | Target planning |
| `/what-if` | What-if Simulator | Hypothetical grade scenarios |
| `/reports` | Reports | Summary and PDF export |
| `/settings` | Settings | Theme, data, preferences |

Routes requiring saved data must show a helpful empty state when no records exist, with a route to add a semester. Do not force users to create a profile before Quick Calculate.

## 4. Domain model

Use stable IDs for records. Generate IDs with `crypto.randomUUID()` where supported, with a safe fallback if needed.

### 4.1 CourseAttempt

```js
{
  id: "uuid",
  courseCode: "CSC 201",
  courseTitle: "Introduction to Computing",
  creditUnits: 3,
  grade: "F",
  gradePoint: 0,
  qualityPoints: 0,
  attemptType: "regular", // "regular" | "carryover"
  repeatedFromAttemptId: null,
  createdAt: "ISO-8601 timestamp",
  updatedAt: "ISO-8601 timestamp"
}
```

- `courseCode` and `courseTitle` may be optional.
- `creditUnits` must be greater than zero.
- `grade` must be one of A, B, C, D, E, F for the default scale.
- `gradePoint` and `qualityPoints` should be derived from the active scale and units; if stored for export/audit, validate consistency on import.
- A carryover may reference an earlier failed `CourseAttempt` using `repeatedFromAttemptId`.
- Do not delete the earlier attempt when a repeat is added.

### 4.2 Semester

```js
{
  id: "uuid",
  level: "200L",
  semesterName: "First Semester",
  academicSession: "2026/2027",
  status: "completed", // "draft" | "completed"
  courses: [/* CourseAttempt[] */],
  createdAt: "ISO-8601 timestamp",
  updatedAt: "ISO-8601 timestamp"
}
```

`level`, `semesterName`, and `academicSession` are record metadata. They are not required for Quick Calculate. A draft/incomplete semester should not be treated as a completed result in summary totals until the product's completion rule is met.

### 4.3 AppData

```js
{
  schemaVersion: 1,
  app: "GradePoint",
  updatedAt: "ISO-8601 timestamp",
  settings: {
    theme: "system", // "light" | "dark" | "system"
    gradeScaleId: "nigeria-5-point-default"
  },
  semesters: [/* Semester[] */]
}
```

### 4.4 Derived values

Do not rely on stored dashboard totals. Derive:
- Semester total credit units.
- Semester total quality points.
- Semester GPA.
- Cumulative total credit units.
- Cumulative total quality points.
- Cumulative CGPA.
- Carryover status.

## 5. Calculation layer

Implement pure functions with no React imports and no direct LocalStorage access.

Suggested API:

```js
getGradePoint(grade, gradeScale)
calculateCourseQualityPoints(creditUnits, grade)
calculateSemesterSummary(courses)
calculateCumulativeSummary(semesters)
calculateQuickCgpa(previousQualityPoints, previousCreditUnits, courses)
calculateRequiredAverage(currentQualityPoints, currentCreditUnits, targetCgpa, remainingUnits)
formatGpa(value)
validateCourse(course)
```

### 5.1 Default grade scale

```js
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
    F: 0
  }
};
```

### 5.2 Semester calculation pseudocode

```js
function calculateSemesterSummary(courses) {
  const validCourses = courses.filter(isCompleteAndValid);

  const totalCreditUnits = sum(validCourses.map(c => c.creditUnits));
  const totalQualityPoints = sum(
    validCourses.map(c => c.creditUnits * gradePointFor(c.grade))
  );

  return {
    totalCreditUnits,
    totalQualityPoints,
    gpa: totalCreditUnits > 0
      ? totalQualityPoints / totalCreditUnits
      : null
  };
}
```

Incomplete rows must be reported separately so the UI can explain why they are excluded. Do not silently classify incomplete rows as F.

### 5.3 Cumulative calculation

Flatten all counted course attempts from completed semesters, including all carryover attempts. Sum all quality points and all units. A repeated course is not a replacement.

### 5.4 Predictor formula

Given:
- `Q` = current total quality points
- `U` = current total credit units
- `T` = target CGPA
- `R` = expected remaining credit units

Required average grade point over remaining units:

`requiredAverage = ((T × (U + R)) - Q) / R`

Validation:
- `U >= 0`
- `Q >= 0`
- `R > 0`
- `T` must be within the supported scale.
- If `requiredAverage > maxGradePoint`, target is unreachable under the configured maximum.
- If `requiredAverage < 0`, target is already exceeded; explain this rather than displaying a negative required GPA as a practical target.
- The prediction is an estimate, not a guarantee.

## 6. Persistence layer

### 6.1 Storage choice

Use browser `localStorage` for explicitly saved records and preferences. Store a JSON string under a versioned key, e.g.:

`gradepoint.appData.v1`

React state is used for temporary Quick Calculate entries. Do not automatically persist Quick Calculate sessions.

### 6.2 Repository API

```js
loadAppData()
saveAppData(appData)
clearAppData()
exportAppData()
parseAndValidateBackup(file)
importAppData(importedData, mode) // "merge" | "replace"
```

Requirements:
- Wrap storage access in try/catch.
- Validate parsed data and schema version.
- Handle unavailable storage and quota errors.
- Do not silently overwrite on import.
- Keep backup export independent of browser storage implementation.
- Never store derived totals as the only record of a calculation.

### 6.3 JSON backup

Include `schemaVersion`, app name, export timestamp, settings, and semester/course data. Reject unsupported schema versions with an actionable message. For merge, define deterministic duplicate handling using IDs; never create duplicate records silently.

## 7. State management

Keep state local to the feature where practical. A small context/provider or lightweight state library may be used if it reduces prop drilling, but do not add a heavy state dependency without a clear need.

- Quick Calculator: ephemeral local component/feature state.
- Saved records: central app data state synchronized to LocalStorage.
- Theme: app settings state synchronized to LocalStorage.
- What-if: isolated cloned state; never mutate saved records directly.

## 8. Component inventory

Reusable components may include:
- `AppShell`
- `SiteHeader`
- `DesktopNavigation`
- `MobileNavigation`
- `PageContainer`
- `PageHeading`
- `CourseEntryRow`
- `CourseList`
- `GradeSelect`
- `CreditUnitInput`
- `GpaResultCard`
- `MetricCard`
- `SemesterCard`
- `EmptyState`
- `ConfirmDialog`
- `ImportBackupDialog`
- `ExportBackupButton`
- `ThemeToggle`
- `PerformanceChart`

Keep components focused. Avoid building one enormous page component.

## 9. Error and edge-case handling

- Empty course list: show prompt, no GPA.
- Missing grade: mark row incomplete; do not treat as F.
- Invalid/non-positive units: inline validation.
- All grades F: GPA is 0.00 if units are valid.
- Zero total units: GPA is unavailable, not NaN.
- Large or malformed JSON file: validate and reject safely.
- LocalStorage unavailable: allow Quick Calculate and explain that saving is unavailable.
- Deleted semester/course: confirm destructive action and recalculate summaries.
- Missing repeated-attempt link: still allow carryover attempt; link is optional.
- Duplicate course codes: allowed; students may have distinct attempts or courses with similar codes.
- User refreshes Quick Calculate: unsaved temporary input may be lost; communicate this with optional save action.

## 10. Testing strategy

Use unit tests for domain calculations and validation, component/integration tests for key flows, and manual browser testing for responsive behaviour.

Minimum calculation tests:
1. One 3-unit A gives 5.00 GPA.
2. A 3-unit F contributes 0 quality points and 3 units.
3. Multiple courses produce the expected weighted GPA.
4. A repeated course is counted again in cumulative totals.
5. Incomplete rows do not count as F.
6. Zero units produce no GPA.
7. Editing/deleting a course updates totals.
8. Quick CGPA correctly combines prior totals with current courses.
9. Predictor identifies reachable and unreachable targets.
10. Rounding only affects display, not intermediate calculations.
