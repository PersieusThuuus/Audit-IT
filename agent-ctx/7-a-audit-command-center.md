# Task 7-a — Audit Command Center

**Agent:** full-stack-developer (Audit Command Center)
**Task:** Create sticky floating `audit-command-center.tsx` component showing live investigation metrics.

## Work Log
- Read `worklog.md`, `src/app/page.tsx`, `src/components/audit/investigation-panel.tsx`, `src/lib/audit-data.ts`, `src/components/audit/scroll-utils.tsx`, `src/app/globals.css` to align with project conventions, color palette (emerald/amber/rose/fuchsia/slate/teal — NO indigo/blue), and existing patterns (AnimatedCounter, BackToTopButton scroll threshold).
- Created `src/components/audit/audit-command-center.tsx` (~484 lines) — self-contained "use client" component.
- Key features:
  - **Visibility**: hidden until `window.scrollY > 500`, auto-hides when `revealed === true`.
  - **Desktop**: `fixed right-4 top-1/2 -translate-y-1/2 z-40 w-[220px] hidden sm:block` — compact card with LIVE badge (pulsing emerald dot), 92×92 SVG circular precision ring (animated strokeDashoffset, color-coded emerald/amber/rose by tier), 2-col stats row (Détectées / Faux positifs), 3-row problem-group mini progress (P1 amber / P2 rose / P3 fuchsia badges with per-id segments lit emerald), optional hint-penalty amber pill, dynamic footer.
  - **Mobile**: `fixed bottom-4 left-4 right-4 z-40 sm:hidden` — slim rounded-2xl bar with precision% left, "X/7 détectées" middle, mini 3-row problem-group indicator right.
  - **Animations**: framer-motion `AnimatePresence` + spring slide-in (`opacity/x` desktop, `opacity/y` mobile), pulsing LIVE dot via `animate-ping`, animated SVG ring strokeDashoffset, `AnimatedAccuracy` helper using `useSpring` + `useMotionValueEvent` for spring-smoothed number transitions.
  - **A11y**: `role="status"` + `aria-label="Statistiques d'audit en direct"`, `aria-hidden="true"` on decorative SVG/icons, WCAG AA contrast (text-slate-500 minimum, 600/700 weights on colored text).
  - **No-print**: wrapper div has `no-print` class so widget disappears from printed reports.
  - **Color rules**: NO indigo/blue. Uses emerald (success/detected), rose (false positive/critical/P2), amber (warning/P1), fuchsia (override/P3), slate (neutral). Matches `investigation-panel.tsx` palette exactly.
- TypeScript strict, no `any` types, `cn` from `@/lib/utils`, lucide-react icons (`Crosshair`, `Target`, `AlertTriangle`, `Zap`).
- Ran `bun run lint` → **pass** (0 errors, 0 warnings).

## Stage Summary
- **File created:** `src/components/audit/audit-command-center.tsx` (~484 lines)
- **Component is self-contained, NOT yet wired into page.tsx** — main agent will integrate.
- **Lint:** pass
- **Key APIs exported:**
  - `AuditCommandCenter` (named export, main component)
  - `AuditCommandCenterProps` (interface)
  - `ProblemGroupStat` (interface)
- **Props interface:**
  ```ts
  interface AuditCommandCenterProps {
    flaggedCount: number;
    totalFindings: number;
    correctFlags: number;
    falsePositives: number;
    missed: number;
    accuracy: number;
    hintPenalty: number;
    revealed: boolean;
    problemGroups: Array<{
      code: "P1" | "P2" | "P3";
      label: string;
      ids: number[];
      flaggedCount: number;
    }>;
  }
  ```

## Integration Notes (for the main agent)
The component is ready to drop into `src/app/page.tsx`. Suggested integration:
1. Import: `import { AuditCommandCenter } from "@/components/audit/audit-command-center";`
2. Place it just before `<AuditFooter />` (or after `<InvestigationPanel />`), wrapped in a fragment.
3. Pass props derived from existing state:
   ```tsx
   <AuditCommandCenter
     flaggedCount={flaggedIds.length}
     totalFindings={TOTAL_FINDINGS}
     correctFlags={correctFlags}
     falsePositives={falsePositives}
     missed={TOTAL_FINDINGS - correctFlags}
     accuracy={accuracy}
     hintPenalty={hintPenalty}
     revealed={revealed}
     problemGroups={[
       { code: "P1", label: "Conflit SoD",        ids: [3, 4, 6], flaggedCount: flaggedIds.filter(id => [3,4,6].includes(id)).length },
       { code: "P2", label: "Accès PAM suspect",  ids: [1, 2],    flaggedCount: flaggedIds.filter(id => [1,2].includes(id)).length },
       { code: "P3", label: "Contournement",      ids: [7, 8],    flaggedCount: flaggedIds.filter(id => [7,8].includes(id)).length },
     ]}
   />
   ```
   The wrapper `no-print` class is already built into the component, so no additional wrapping is needed.
