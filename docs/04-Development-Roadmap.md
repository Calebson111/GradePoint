# GradePoint — Development Roadmap

**Version:** 1.0  
**Approach:** Incremental implementation with acceptance checks after every phase.

## 1. Development principles

- Build a working product in small, verifiable increments.
- Read the SRS, SSD, and UI/UX specification before coding.
- Do not generate the entire application in one unreviewed pass.
- Keep calculation functions independent and test them before connecting the UI.
- Avoid adding backend services or authentication in Version 1.
- Use real responsive layouts, not desktop-only mockups.
- After each phase, run the app, inspect it, test the requirements, and fix issues before proceeding.

## 2. Phase 0 — Project setup

### Tasks
- Create Vite React JavaScript project.
- Configure Tailwind CSS using the current supported setup for the installed version.
- Install Lucide React.
- Add routing.
- Set up global styles and design tokens.
- Create the agreed folder structure.
- Add linting/formatting and test tooling if not already included.
- Create a basic application shell.

### Acceptance checks
- Development server starts successfully.
- No console errors on initial load.
- Routes render.
- Tailwind styles work.
- Responsive viewport can be inspected.

## 3. Phase 1 — Brand foundation and homepage

### Tasks
- Implement GradePoint wordmark/logo treatment (simple, original icon + text; avoid copying existing brands).
- Apply tagline: “Your academic journey, calculated.”
- Build responsive header and navigation.
- Build concise homepage hero.
- Add Quick Calculate and My Records entry points.
- Add compact feature summary and footer.
- Implement light/dark theme foundation.

### Acceptance checks
- Homepage is uncluttered.
- Calculator form is not embedded in the homepage.
- Quick Calculate opens its own route.
- My Records opens its own route.
- Header works on mobile and desktop.
- Theme is consistent across page elements.

## 4. Phase 2 — Calculation engine and Quick Calculator

### Tasks
- Implement default 5.0 grade scale.
- Implement pure functions for course quality points, semester GPA, cumulative CGPA, formatting, and validation.
- Add unit tests for calculation edge cases.
- Build Semester GPA / CGPA mode switch.
- Build dynamic course rows.
- Add instant result updates.
- Add previous quality points/units inputs for quick CGPA mode.
- Add reset and optional Save Result interaction.
- Add clear empty, incomplete, and invalid states.

### Acceptance checks
- A=5, B=4, C=3, D=2, E=1, F=0.
- F contributes zero quality points and its units remain in the denominator.
- Incomplete grade is not treated as F.
- Results update without pressing a calculate button.
- Quick calculation works without profile setup.
- User can leave without saving.
- CGPA quick mode correctly combines prior totals with current courses.
- Calculations match hand-checked test cases.

## 5. Phase 3 — Local persistence and academic records

### Tasks
- Define versioned AppData schema.
- Implement LocalStorage repository with error handling.
- Build Add Semester flow.
- Build semester list and semester detail pages.
- Build course add/edit/delete.
- Build dashboard summary and GPA progression chart.
- Add optional saving of Quick Calculator results into a new semester.
- Add safe delete confirmation.

### Acceptance checks
- Saved data survives page refresh in the same browser.
- No data is saved from Quick Calculate unless the user chooses Save.
- Editing/deleting courses recalculates all derived values.
- Dashboard totals are derived from stored attempts.
- Empty records state provides a clear first action.
- Storage failures do not break Quick Calculate.

## 6. Phase 4 — Carryover tracking

### Tasks
- Add regular/carryover attempt type.
- Allow optional link to original failed attempt.
- Build carryover tracker view.
- Show original F and later attempt separately.
- Add explanatory policy note.

### Acceptance checks
- Adding a repeated course does not remove or replace the original F.
- Both attempts count in cumulative quality points and units.
- Carryover status reflects recorded attempts.
- Users can record a repeat even if they cannot link the original attempt.

## 7. Phase 5 — Predictor and What-if Simulator

### Tasks
- Implement required-average prediction formula.
- Add target CGPA and remaining-units form.
- Show reachable/unreachable states.
- Add manual-input mode when there are no saved records.
- Build isolated What-if scenario state.
- Add comparison view and reset scenario action.

### Acceptance checks
- Predictor calculations are unit-tested.
- Unreachable targets are identified correctly.
- What-if changes never mutate saved records.
- Results are labelled as estimates/hypotheticals.
- Edge cases such as zero remaining units are handled.

## 8. Phase 6 — Reports and data backup

### Tasks
- Build academic summary report.
- Implement PDF export.
- Implement JSON export with schema version and export timestamp.
- Implement JSON file import and validation.
- Provide merge/replace options.
- Confirm before replacing existing records.
- Add local data deletion with confirmation.

### Acceptance checks
- Exported JSON can be imported back.
- Invalid or unsupported files are rejected with a useful message.
- Import does not silently overwrite records.
- PDF is readable on common devices.
- User understands local storage limitations.

## 9. Phase 7 — Polish, QA, and deployment

### Tasks
- Test all routes on mobile, tablet, and desktop.
- Check keyboard accessibility and focus states.
- Check color contrast in light and dark themes.
- Test LocalStorage failure cases.
- Test calculations with realistic and edge-case data.
- Remove console warnings and unused code.
- Optimize assets and bundle size.
- Add page metadata, favicon, and basic SEO.
- Deploy to Vercel.
- Test the production deployment.

### Acceptance checks
- All SRS acceptance criteria pass.
- No critical console errors.
- No horizontal overflow on narrow screens.
- Main user journeys work on production URL.
- Backup/restore and calculation tests pass.
- No secrets or unnecessary environment variables are committed.

## 10. Required test scenarios

### Calculation scenarios

1. One 3-unit A: 15 quality points / 3 units = 5.00.
2. One 3-unit F: 0 quality points / 3 units = 0.00.
3. 3-unit A + 2-unit B: (15 + 8) / 5 = 4.60.
4. 3-unit F in one semester, then 3-unit B in a later semester: both attempts count; combined contribution is 12 quality points over 6 units.
5. Incomplete course row: excluded until grade and valid units are entered.
6. No valid courses: display no result rather than NaN.
7. Course edit and delete: update all affected summaries.

### User journey scenarios

1. Visitor opens homepage → Quick Calculate → enters courses → sees live GPA → leaves without saving.
2. Visitor opens homepage → Quick Calculate → enters prior totals and current courses → sees CGPA.
3. Visitor calculates → Save Result → supplies semester metadata → record appears in My Records.
4. Returning user opens My Records → sees saved dashboard after refresh.
5. User records F → later adds carryover attempt → both attempts remain in cumulative calculation.
6. User changes grades in What-if → saved academic history remains unchanged.
7. User exports JSON → clears/reloads app → imports JSON → records restore.

## 11. Coding agent instructions

The coding agent must:
- Treat the four project documents as the baseline source of truth.
- Start with Phase 0 and Phase 1 only unless explicitly asked to continue.
- Before each phase, state the files/components it plans to create or change.
- Implement and test one phase at a time.
- Explain significant architecture and calculation decisions.
- Avoid replacing existing working code without inspecting it.
- Never invent completion; report tests actually run and their results.
- Ask before introducing a backend, authentication, paid service, or major dependency not specified here.
- Keep the UI polished and responsive; do not substitute a generic admin template.
- Preserve the homepage structure: a compact landing page with Quick Calculate and My Records as the primary actions; calculator on its own page.
