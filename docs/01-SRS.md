# GradePoint — Software Requirements Specification (SRS)

**Version:** 1.0  
**Status:** Baseline for Version 1  
**Product tagline:** Your academic journey, calculated.

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements for GradePoint Version 1. It is intended for the product owner, UI/UX designer, developer, and AI coding agent.

### 1.2 Product scope

GradePoint is a lightweight web application for Nigerian university students to:
- Calculate semester GPA and cumulative GPA quickly.
- Optionally save academic records and track performance over time.
- Record repeated/carryover course attempts.
- Estimate future CGPA outcomes.
- Experiment with hypothetical grades without changing saved records.
- Export reports and back up/restore saved data.

The product must support two distinct usage patterns:
1. **Quick Calculate:** one-off calculation, no profile setup, no compulsory save.
2. **My Academic Records:** optional ongoing record keeping using browser-local storage.

### 1.3 Out of scope for Version 1

- User registration, login, and password management.
- Cloud synchronization or multi-device account sync.
- University portal integration or result verification.
- Lecturer, department, or administrator accounts.
- Payments, advertisements, social features, or messaging.
- Backend API, Supabase, or server-side database.
- Claims that a calculated result is an official university result.

## 2. Users and use cases

### 2.1 Primary users

- A student who wants to calculate one semester GPA and leave.
- A student who knows their previous cumulative credit units and quality points and wants to calculate an updated CGPA.
- A student who wants to store semesters and track academic performance.
- A student who wants to estimate a target CGPA or test possible grades.

### 2.2 Core use cases

**UC-01: Calculate semester GPA**
1. User opens Quick Calculator.
2. User enters one or more courses, each with credit units and a grade.
3. App calculates quality points and GPA immediately as valid inputs change.
4. User may reset, export/print, or optionally save the result.

**UC-02: Calculate cumulative CGPA without a saved profile**
1. User selects CGPA mode.
2. User enters previous total quality points and previous total credit units, or enters prior semester totals using a clearly labelled prior-records section.
3. User enters current semester courses.
4. App calculates the combined CGPA.
5. User may leave without saving.

**UC-03: Save a Quick Calculate result**
1. User selects Save Result.
2. App offers to save the calculation as a new semester in My Academic Records.
3. User supplies only the information needed to identify the record (level/year and semester label); these fields are not required for a one-off calculation.
4. App saves the courses and recalculates the academic summary.

**UC-04: Manage academic records**
1. User opens My Records.
2. User creates an academic semester.
3. User adds, edits, or deletes course attempts.
4. App recalculates semester GPA and cumulative CGPA.
5. Changes persist in LocalStorage.

**UC-05: Record a carryover**
1. User adds the repeated course in the later semester.
2. User may mark it as a carryover and optionally link it to the earlier failed attempt.
3. The earlier F attempt remains unchanged.
4. The new attempt is counted as another course attempt in the new semester and cumulative totals.

**UC-06: Use What-if Simulator**
1. User selects an existing record or enters a hypothetical set of courses.
2. User changes hypothetical grades/units.
3. App displays projected GPA/CGPA separately.
4. Saved records are not modified unless the user explicitly chooses to apply/save changes.

**UC-07: Use CGPA Predictor**
1. User provides current quality points and credit units (or uses saved records).
2. User provides a target CGPA and expected remaining credit units.
3. App calculates the average grade point required over the remaining units and indicates whether the target is mathematically reachable within the configured maximum grade point.

**UC-08: Backup and restore**
1. User exports saved academic data as a JSON file.
2. User later imports a valid GradePoint JSON backup.
3. App validates the file and previews or confirms the import.
4. App must not silently overwrite existing records.

## 3. Academic calculation rules

### 3.1 Default grading scale

| Letter grade | Grade point |
|---|---:|
| A | 5 |
| B | 4 |
| C | 3 |
| D | 2 |
| E | 1 |
| F | 0 |

The initial product uses a 5.0 grade-point scale. Do not infer percentage mark boundaries from letter grades unless a future requirement explicitly adds them.

### 3.2 Course quality points

For each course attempt:

`qualityPoints = creditUnits × gradePoint`

Credit units must be a positive number. Support integer credit units initially; design the calculation layer so fractional units can be supported later if needed.

### 3.3 Semester GPA

`semesterGPA = sum(course quality points) / sum(course credit units)`

- An F contributes zero quality points.
- The failed course's credit units remain in the denominator.
- Courses without a selected grade are incomplete and must not be silently treated as F.
- A semester with no valid graded courses has no GPA; show a helpful empty/incomplete state instead of NaN or Infinity.

### 3.4 Cumulative CGPA

`CGPA = sum(quality points across all counted attempts) / sum(credit units across all counted attempts)`

- Every completed course attempt counts.
- A failed attempt remains in the totals with zero quality points and its credit units in the denominator.
- A repeated course in a later semester is a new attempt. Its units and quality points are added again.
- Do not replace, erase, or retroactively overwrite the original F when the course is passed later.
- A carryover attempt may link to the original attempt for display and tracking, but linking does not change the arithmetic.

### 3.5 Rounding and display

- Keep full numeric precision internally.
- Display GPA/CGPA to two decimal places by default.
- Do not round individual course quality points.
- Use a single shared formatting utility for displayed values.
- Ensure rounding is consistent across calculator, dashboard, reports, and predictor.
- The displayed two-decimal result is presentation; calculations use unrounded totals.

### 3.6 CGPA quick mode inputs

The one-off CGPA calculator must not force semester history setup. Provide a compact prior-performance input:
- Previous total quality points.
- Previous total credit units.
- Current courses and grades.

Then calculate:

`updatedCGPA = (previousQualityPoints + currentSemesterQualityPoints) / (previousCreditUnits + currentSemesterCreditUnits)`

Validate that previous units are zero or greater and that quality points are non-negative. If previous units are zero, explain that the result is effectively the current semester GPA.

## 4. Functional requirements

### 4.1 Homepage and navigation

- **FR-001:** The homepage shall display the GradePoint logo/name and tagline.
- **FR-002:** The homepage shall provide two clear primary actions: Quick Calculate and My Records.
- **FR-003:** The homepage shall not display a large, full calculator form.
- **FR-004:** Quick Calculate shall open a dedicated calculator page.
- **FR-005:** My Records shall open the saved-record experience.
- **FR-006:** The homepage shall briefly communicate the product's value without overwhelming visitors.
- **FR-007:** Navigation shall work on mobile and desktop.

### 4.2 Quick Calculator

- **FR-010:** The calculator shall support Semester GPA and CGPA modes.
- **FR-011:** The user shall be able to add and remove course rows.
- **FR-012:** Each course row shall accept course code/title (optional), credit units, and grade.
- **FR-013:** The grade selector shall use A, B, C, D, E, F and the default 5.0 mapping.
- **FR-014:** The calculator shall update results immediately when valid values change.
- **FR-015:** The calculator shall show total credit units, total quality points, and GPA/CGPA.
- **FR-016:** Invalid or incomplete rows shall be clearly identified and excluded until valid.
- **FR-017:** The user shall be able to reset the form after confirmation if data could be lost.
- **FR-018:** The user shall be able to leave without saving.
- **FR-019:** Saving shall be optional and shall not require account creation.
- **FR-020:** The CGPA mode shall accept previous total quality points and previous total credit units without requiring a level or semester profile.
- **FR-021:** The calculator shall support adding a Quick Calculate result to My Academic Records.

### 4.3 Academic records

- **FR-030:** Users shall be able to create, edit, and delete academic semesters.
- **FR-031:** Level/year and semester label shall be metadata, not prerequisites for Quick Calculate.
- **FR-032:** Users shall be able to add, edit, and delete course attempts in a semester.
- **FR-033:** Each semester shall show its total units, total quality points, and GPA.
- **FR-034:** The dashboard shall show cumulative CGPA and total counted credit units.
- **FR-035:** Cumulative values shall be recalculated from the stored course attempts, not maintained as an independently editable number.
- **FR-036:** Users shall be able to view previous semester details.
- **FR-037:** The app shall retain an original failed attempt when a later repeat is entered.

### 4.4 Carryover tracker

- **FR-040:** Users shall be able to mark a course attempt as a carryover/repeat.
- **FR-041:** Users may link the repeat to a prior failed attempt.
- **FR-042:** The tracker shall show the original attempt and later attempt separately.
- **FR-043:** Both attempts shall count in cumulative totals according to the defined policy.
- **FR-044:** The interface shall explain that repeat policies can vary by institution and GradePoint uses the configured calculation rule.

### 4.5 Predictor and What-if

- **FR-050:** The predictor shall calculate the required average grade point over remaining credit units for a target CGPA.
- **FR-051:** The predictor shall show when a target is mathematically unreachable under a 5.0 maximum.
- **FR-052:** The predictor shall allow manual inputs when no saved record exists.
- **FR-053:** What-if changes shall be isolated from saved records.
- **FR-054:** The user shall be able to compare hypothetical and current results.
- **FR-055:** Applying hypothetical changes to saved records shall require an explicit confirmation.

### 4.6 Reports and data management

- **FR-060:** Users shall be able to view a summary of academic records.
- **FR-061:** Users shall be able to export a PDF report.
- **FR-062:** Users shall be able to export saved records as JSON.
- **FR-063:** Users shall be able to import a valid GradePoint JSON backup.
- **FR-064:** The app shall validate imported data and reject malformed or unsupported files with a clear explanation.
- **FR-065:** Import shall provide a safe choice to merge or replace records; replacement requires confirmation.
- **FR-066:** The app shall explain that locally stored data is tied to the browser/device and can be lost if browser data is cleared.

### 4.7 Settings

- **FR-070:** Users shall be able to switch light/dark theme.
- **FR-071:** Users shall be able to view the default grade-point mapping.
- **FR-072:** The app shall provide calculation and data-management preferences.
- **FR-073:** Any configurable academic classification thresholds shall be labelled as user-configurable or illustrative, not universal Nigerian standards.

## 5. Non-functional requirements

- **NFR-001 Usability:** A first-time visitor should be able to reach Quick Calculate directly from the homepage.
- **NFR-002 Mobile-first:** Core flows must work on narrow smartphone screens without horizontal scrolling.
- **NFR-003 Performance:** Calculations should update locally without network requests or page reloads.
- **NFR-004 Reliability:** Core calculation functions must be deterministic and unit-tested.
- **NFR-005 Data integrity:** Invalid imports or edits must not silently corrupt saved records.
- **NFR-006 Privacy:** No academic data is transmitted to a server in Version 1.
- **NFR-007 Accessibility:** Inputs have visible labels; keyboard focus is visible; text/background contrast is sufficient; controls have accessible names.
- **NFR-008 Compatibility:** Support current major mobile and desktop browsers.
- **NFR-009 Maintainability:** Calculation logic, persistence, UI, and presentation must be separated.
- **NFR-010 Error handling:** Empty states, invalid input, storage failures, and import failures must be handled gracefully.

## 6. Data persistence and privacy

- React state holds unsaved, temporary Quick Calculate inputs.
- LocalStorage holds explicitly saved academic records and preferences.
- JSON is the serialized data format used for backup and restoration.
- Do not automatically save every Quick Calculate session.
- Do not store passwords or sensitive identity data; no account is required.
- Handle LocalStorage quota/security errors and explain when saving is unavailable.
- Include a clear option to delete locally saved records, with confirmation.

## 7. Acceptance criteria

Version 1 is acceptable when:
1. A visitor can calculate semester GPA without creating an account or saving.
2. A visitor can calculate cumulative CGPA by entering previous quality points/units and current courses.
3. GPA updates when a course grade or credit unit changes.
4. F contributes zero quality points but its credit units remain counted.
5. A repeated course is counted as another attempt; the original F remains.
6. Saved records persist after refresh in the same browser.
7. Editing/deleting a course recalculates semester and cumulative totals correctly.
8. JSON export and import work with validation.
9. What-if calculations do not mutate saved records.
10. Core flows work on mobile and desktop.
11. No account, backend, or cloud database is required.
12. The interface never presents an illustrative classification as a universal official classification.

## 8. Open implementation notes

- The default grade-point mapping is fixed for the first release. If grade-point mappings become editable, imported records must preserve the scale used at the time of calculation or clearly define migration behaviour.
- Academic classification labels/thresholds are not yet universally specified. Keep them configurable and avoid hard-coded universal claims.
- University-specific policies for repeated courses may differ. Version 1 implements the explicitly selected GradePoint rule: count every attempt independently.
