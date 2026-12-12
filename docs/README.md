# GradePoint — Project Documentation

**Tagline:** Your academic journey, calculated.  
**Product:** GradePoint  
**Initial target:** Nigerian university students  
**Default grading scale:** 5.0  
**Release:** Version 1 (client-side, no account required)

## Documents

1. `01-SRS.md` — Software Requirements Specification
2. `02-SSD.md` — Software Design Document
3. `03-UI-UX-Specification.md` — Visual and interaction specification
4. `04-Development-Roadmap.md` — Phased implementation and acceptance plan

## Product summary

GradePoint is a lightweight, mobile-friendly GPA/CGPA calculator and academic-record tracker. The homepage is intentionally simple. Visitors can open a dedicated Quick Calculator page without creating an account, choosing a level, or saving data. Students who want ongoing tracking can use My Records, where they can create semesters, manage courses and carryovers, view their CGPA, and use additional planning and reporting tools.

## Decisions already established

- Product name: GradePoint
- Tagline: Your academic journey, calculated.
- Default grade points: A=5, B=4, C=3, D=2, E=1, F=0
- Failed attempts count as zero quality points while their credit units remain in the denominator.
- A repeated course is a new attempt in the later semester. The original failed attempt remains in the historical record and both attempts count in cumulative totals.
- Quick Calculate is separate from the homepage and does not require saving.
- No account, backend, or cloud database in Version 1.
- Saved records are stored locally in the browser. JSON is the serialization/backup format, not the storage engine.
- Users can export and import a JSON backup.
- Planned stack: React + JavaScript, Vite, Tailwind CSS, Lucide React, Recharts, LocalStorage, jsPDF, Vercel.

## Important implementation note

GradePoint provides calculations based on the grading rules configured in the app. Nigerian universities may have different grading thresholds, rounding rules, carryover/repeat policies, and classification boundaries. The default 5.0 grade-point mapping is fixed for the initial product, but classification labels and optional grade boundaries must be clearly presented as configurable or illustrative rather than claiming to represent every institution.

## Suggested agent workflow

1. Read all four documents before implementation.
2. Implement one roadmap phase at a time.
3. Do not add authentication, Supabase, a server, or unrelated features in Version 1.
4. Keep calculation logic in tested pure JavaScript functions, separate from React components.
5. Do not silently change the carryover calculation policy.
6. Test mobile layouts and all calculation edge cases before calling a phase complete.
