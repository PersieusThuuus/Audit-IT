# Task 5-c — AuditReportPrint component

## Agent
audit-report-print-creator

## Task
Create a polished, printable "Audit Report" memo component at
`src/components/audit/audit-report-print.tsx` that renders AFTER
`revealed === true && quizSubmitted === true`. The memo summarizes the
student's audit session in 8 sections (letterhead, synthèse exécutive,
métriques de détection, conditions d'audit, constats, référentiel de
contrôle, auto-évaluation, signatures) and includes a print button.

## Work Log
- Read `worklog.md` (first 50 + last ~160 lines) to absorb the project's
  visual language: emerald/amber/rose/fuchsia/slate palette, NO indigo,
  NO blue; shadcn/ui Badge; `cn` from `@/lib/utils`; Framer Motion
  `whileInView` is unreliable on conditionally-mounted components —
  use `initial`+`animate` instead.
- Read `src/lib/audit-data.ts` to confirm `Constat` shape (id, code,
  title, icon, severity, logIds, summary, framework, fraudType) and the
  3 constats: C1=SoD critical, C2=PAM critical, C3=SOX/COSO warning.
- Mapped constats to the project's existing P1/P2/P3 problem-group codes
  used in `investigation-panel.tsx` and `hint-system.tsx`:
    - constat 1 (SoD)      → P1, amber
    - constat 2 (PAM)      → P2, rose
    - constat 3 (SOX/COSO) → P3, fuchsia
- Read `src/app/globals.css` print stylesheet to confirm that the print
  button (rendered as a `<Button>`) is auto-hidden when printing; also
  added an explicit `no-print` wrapper for safety.
- Read existing components (`audit-analysis.tsx`, `auditor-verdict.tsx`,
  `ui/badge.tsx`) to match severity colors, prop patterns, and variant
  API.
- Created `src/components/audit/audit-report-print.tsx` (~753 lines):
  - `"use client"` directive; named export `AuditReportPrint`; exported
    `AuditReportPrintProps` interface exactly matching the spec.
  - Returns `null` if `!revealed || !quizSubmitted`.
  - Framer Motion `motion.section` with
    `initial={{opacity:0, y:16}} animate={{opacity:1, y:0}}` (NOT
    whileInView) per the documented bug fix.
  - 8 sections, all in French:
      1. Letterhead — "CABINET D'AUDIT INTERNE" header, serif title
         "RAPPORT D'AUDIT — TECHFINANCE CORP", memo-style 2-col
         metadata `<dl>` (entité, périmètre, période, mission,
         auditeur junior, superviseur, niveau, logs examinés),
         right-aligned référence `AUD-2023-10-15-TFC` + date.
      2. Synthèse exécutive — dynamic paragraph summarizing performance
         with color-coded precision % and hint penalty.
      3. Métriques de détection — 3-col stat grid (Target / AlertTriangle
         / XCircle) for detected/7, false positives, missed.
      4. Conditions d'audit — 3-col stat grid (Clock / Gauge / Lightbulb)
         for timed mode + mm:ss, difficulty level, hints used + penalty.
      5. Constats d'audit — list mapping the 3 constats with P1/P2/P3 +
         severity badges + 1-line summary + framework + log ids +
         optional ACFE fraud type.
      6. Référentiel de contrôle — SOX 302 + SOX 404 cards with emerald
         check icons, COSO 5 composantes list.
      7. Auto-évaluation — quiz score + mention badge with 3 tiers:
         "Maître du quiz" (100%), "Bien maîtrisé" (≥70%), "À consolider"
         (<70%).
      8. Signatures — junior + senior signature lines + date footer.
  - Visual: white bg, p-8/p-10, border-2 border-slate-200, shadow-xl,
    max-w-4xl mx-auto. Subtle "AUDIT REPORT" watermark
    (text-slate-100/70, font-black, rotate-30, absolute, pointer-events-
    none). font-serif on title and section headings. Color accents:
    amber (P1), rose (P2), fuchsia (P3), emerald (success), slate
    (neutral). NO indigo, NO blue.
  - "Imprimer ce rapport" print button (Printer icon) at the top in a
    `no-print` div; calls `window.print()` with `typeof window` guard.
  - Date via `toLocaleDateString('fr-FR', {day:'2-digit', month:'long',
    year:'numeric'})`; elapsed seconds via local `formatDuration`
    helper → mm:ss.
  - Strict TypeScript, no `any`. Helper sub-components: MetaRow,
    SectionTitle, StatCard. Const-object color maps use `as const`
    to prevent Tailwind purge issues.
  - Accessibility: aria-labelledby/aria-label on section, aria-hidden on
    decorative icons, semantic HTML (header/section/ul/footer/dl/dt/dd).

## Verification
- `bun run lint` — pass (0 errors, 0 warnings)
- dev.log tail — "✓ Compiled in 260ms" / "✓ Compiled in 222ms", no errors

## Stage Summary
- File created: `src/components/audit/audit-report-print.tsx` (~753 lines)
- Component is self-contained, NOT wired into `page.tsx` (main agent will
  integrate).
- Lint: pass
- Key APIs exported: `AuditReportPrint` (named export),
  `AuditReportPrintProps` (interface)
