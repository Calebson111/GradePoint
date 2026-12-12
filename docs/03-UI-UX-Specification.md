# GradePoint — UI/UX Specification

**Version:** 1.0  
**Brand:** GradePoint  
**Tagline:** Your academic journey, calculated.

## 1. Experience goals

GradePoint should feel like a polished student utility, not a university administration portal or a generic analytics template.

The experience must:
- Make the quick calculation path obvious immediately.
- Keep the homepage visually light and uncluttered.
- Separate one-off calculation from long-term academic tracking.
- Be especially comfortable on smartphones.
- Use clear language and avoid unnecessary setup.
- Make results easy to read and trust.

## 2. Information architecture

### Primary homepage actions

The homepage has two prominent actions:
1. **Quick Calculate** — opens `/quick-calculate`.
2. **My Records** — opens `/records`.

Do not embed a large calculator form in the homepage hero. The homepage may include a compact navigation link or button to Quick Calculate, but all course entry belongs on the dedicated calculator page.

### Navigation

Desktop:
- Brand/logo on the left.
- Compact links to Quick Calculate and My Records.
- Secondary access to features/settings.
- Theme toggle.

Mobile:
- Compact header with logo and menu.
- Quick Calculate should remain easy to reach.
- Use a simple mobile navigation pattern; avoid cramming all links into the header.
- Within the saved-record experience, use a compact bottom navigation only if it improves access and does not compete with the page content.

## 3. Page structure

### 3.1 Homepage (`/`)

Recommended order:
1. Header: GradePoint mark/name, navigation, theme toggle.
2. Hero: tagline/headline and concise explanation.
3. Two primary action cards/buttons:
   - Quick Calculate
   - My Records
4. Small feature summary (e.g. track CGPA, plan targets, manage carryovers).
5. Short how-it-works or trust/privacy note: calculations happen in the browser; no account required.
6. Footer with About, Privacy, and product/version information.

The homepage should not be a long marketing page. Aim for one concise screen on common phone sizes, with supporting details below.

### 3.2 Quick Calculator (`/quick-calculate`)

Dedicated, distraction-free calculator page.

Top:
- Back navigation.
- Page title “Quick Calculator”.
- Theme toggle if not already globally accessible.
- Segmented mode switch: “Semester GPA” and “CGPA”.

Course form:
- Repeating course rows with course code/title (optional), credit units, and grade.
- Add Course action.
- Remove action per row.
- Clear validation messages.

Result area:
- Large but proportionate result card.
- Show GPA/CGPA to two decimals and `/ 5.00`.
- Show total credit units and total quality points.
- Update instantly as inputs change.
- In CGPA mode, show compact “Previous results” inputs for previous total quality points and previous total credit units. These are optional only when the user is calculating semester GPA; required for a meaningful cumulative calculation if they have prior academic history.

Actions:
- Save Result (optional).
- Reset.
- Export/print result where practical.

Do not require level, academic session, university name, or semester metadata to calculate. Ask for record metadata only if the user chooses to save.

### 3.3 My Records dashboard (`/records`)

Recommended order:
1. Page title and Add Semester action.
2. Main CGPA summary card.
3. Supporting metrics: total counted units, completed semesters, latest semester GPA.
4. GPA progression chart.
5. Recent semesters list.
6. Carryover summary/shortcut.
7. Quick links to Predictor, What-if, Reports.

When no records exist, show an inviting empty state:
- Explain that records are stored on this device/browser.
- Primary action: Add First Semester.
- Secondary action: Import Backup.
- Also provide a link back to Quick Calculate.

### 3.4 Semester list and detail

Semester list:
- Group or sort by academic session and level.
- Show semester name, GPA, units, and completion status.
- Add, edit, and delete controls.

Semester detail:
- Clear semester heading.
- GPA, units, quality points.
- Course table/list with code/title, units, grade, quality points, attempt label.
- Add/Edit/Delete course actions.
- Carryover badge where relevant.
- Mobile layout must convert tables into readable stacked rows/cards rather than force horizontal scrolling.

### 3.5 Carryover Tracker

- Show original failed attempt and later repeated attempt as separate entries.
- Make status clear: outstanding, repeated, passed on a later attempt (based on recorded attempts).
- Do not imply the later pass removes the original F from GradePoint's CGPA calculation.
- Explain the app's attempt-counting policy in concise helper text.

### 3.6 Predictor

- Show current CGPA and counted units if saved records exist.
- Allow manual inputs if there are no records.
- Inputs: target CGPA and remaining credit units.
- Show required average grade point, feasibility, and a short explanation.
- Do not promise a final result; label as projection/estimate.

### 3.7 What-if Simulator

- Clearly label all results as hypothetical.
- Let users adjust grades in a separate scenario.
- Show comparison between current saved CGPA and projected CGPA.
- Provide Reset Scenario.
- Never mutate saved records without explicit confirmation.

### 3.8 Reports and Settings

Reports:
- Summary of CGPA, total units, semester results, and carryover attempts.
- PDF export.
- JSON backup export/import should be under data management, with a shortcut from Reports if useful.

Settings:
- Theme.
- Grade scale information.
- Data backup/restore.
- Clear local data with confirmation.
- Calculation preferences and app information.

## 4. Visual identity

### 4.1 Brand personality

- Clear
- Confident
- Encouraging
- Calm
- Academic without looking old-fashioned
- Modern without unnecessary decoration

### 4.2 Suggested palette

Use design tokens rather than scattering raw color values through components.

Light theme:
- Primary navy: `#14243A`
- Deep navy: `#0E1B2D`
- Emerald accent: `#15966A`
- Emerald soft: `#E7F6EF`
- Page background: `#F7F9FC`
- Surface: `#FFFFFF`
- Main text: `#172337`
- Muted text: `#64748B`
- Border: `#E3E8EF`
- Error: `#C2413B`
- Warning: `#B7791F`

Dark theme:
- Page background: `#0D1726`
- Surface: `#142238`
- Elevated surface: `#1A2B43`
- Main text: `#F3F6FA`
- Muted text: `#A8B5C7`
- Border: `#2A3B52`
- Emerald accent: `#48C995`

Use colors semantically and check contrast. Do not rely on color alone to communicate grades or status.

### 4.3 Typography

- Primary font: Inter (with a sensible system fallback).
- Use a restrained type scale.
- Strong page titles, clear field labels, readable body text.
- Use tabular numerals for GPA, CGPA, units, and quality points.
- Avoid excessive all-caps labels.

### 4.4 Shape, spacing, and effects

- Use consistent spacing tokens based on a 4px or 8px rhythm.
- Cards may use moderate corner radii (12–18px).
- Prefer subtle borders and restrained shadows.
- Avoid excessive glassmorphism, gradients, floating decorations, and oversized empty hero illustrations.
- Use animation sparingly: quick transitions for navigation, theme changes, and result updates.
- Respect reduced-motion preferences.

## 5. Responsive behaviour

Mobile-first requirements:
- No horizontal page overflow at 320px width.
- Course input rows may stack vertically on narrow screens.
- Grade and credit-unit controls must remain comfortably tappable.
- Result card should be visible near the form without overwhelming the screen.
- Primary actions should be easy to reach.
- Desktop may use a wider two-column calculator layout, with course entry on one side and a sticky or aligned result summary on the other.
- Dashboard metrics should collapse from multi-column cards to a vertical or two-column mobile layout.

## 6. Interaction and content rules

- Results update automatically; no repeated Calculate button is required.
- Buttons must have clear action labels.
- Destructive actions require confirmation.
- Incomplete rows are visibly incomplete and are not silently counted as F.
- Show empty states with a next action.
- Use plain language: “Credit units”, “Grade”, “Semester GPA”, “Current CGPA”.
- Distinguish “Save Result” from “Export Backup”.
- Explain LocalStorage in user-friendly terms: “Your records stay in this browser on this device. Export a backup if you want to move them or keep a copy.”
- Use “projection” or “estimate” for predictor output.
- Do not claim that GradePoint's class-of-degree labels are official for every Nigerian university.

## 7. Accessibility

- Every input has a persistent visible label.
- All controls are keyboard accessible.
- Focus states are visible.
- Use semantic headings and landmarks.
- Dialogs manage focus and can be dismissed accessibly.
- Icons that convey meaning have accessible labels; decorative icons are hidden from assistive technology.
- Maintain sufficient text contrast.
- Error messages identify the field and explain how to fix it.
- Do not rely solely on color for pass/fail or status.

## 8. UI quality checklist

Before sign-off:
- Homepage is visually calm and not dominated by the calculator.
- Quick Calculate is discoverable within one action from the homepage.
- Calculator is a separate page.
- My Records is clearly optional.
- Forms work at narrow mobile widths.
- GPA result is prominent but proportionate.
- Tables become mobile-friendly lists/cards.
- Light and dark themes are consistent.
- Loading, empty, error, and confirmation states are designed.
- The app feels like one coherent product across all routes.
