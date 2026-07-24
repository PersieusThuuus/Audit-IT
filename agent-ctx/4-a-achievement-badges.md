# Task 4-a — Achievement Badges System Developer

## Work Summary

Created the Achievement Badges system component (`src/components/audit/achievement-badges.tsx`) and integrated it into the Audit Lab project's main page.

## Files Created

- `src/components/audit/achievement-badges.tsx` (~360 lines) — Achievement Badges component with 9 badge definitions, unlock logic, locked/unlocked card variants, Framer Motion animations, and progress bar.

## Files Modified

- `src/app/page.tsx` — Added import for `AchievementBadges` and rendered it after `MethodologyGlossary` and before `SelfEvaluation`, passing all required props.

## Key Decisions

1. **Unlock logic as pure function**: `computeUnlocks()` is a pure function that derives badge unlock status entirely from props. No useState/useEffect needed for the core logic.

2. **Dynamic Framer Motion keys**: Used `AnimatePresence` with keys like `badge.id-u` / `badge.id-l` so that badge unlock transitions trigger mount/unmount animations (locked card exits, unlocked card enters with bounce).

3. **No ref/state tracking for "newly unlocked"**: React 19 strict-mode lint rules (`react-hooks/refs`, `react-hooks/set-state-in-effect`) prohibit reading refs during render and calling setState synchronously in effects. Instead, the "newly unlocked" animation is handled entirely through Framer Motion's mount animation (scale bounce + pulse ring + glow that fade over 3-3.5s).

4. **Theme color mapping**: emerald for success badges, amber for SoD-related, rose for PAM-related, fuchsia for override-related, teal for general achievements — matching the existing project's color system.

5. **Quiz Master condition**: Used hardcoded quiz answers `{id:1, correct:1}, {id:2, correct:2}, {id:3, correct:0}` that match the SelfEvaluation component's quiz questions.

## Lint Issues Resolved

- Initial version had `useRef` + `useState` + `useEffect` for tracking "newly unlocked" badges — caused 3 lint errors:
  1. `react-hooks/rules-of-hooks`: Hooks called conditionally (after early return)
  2. `react-hooks/set-state-in-effect`: setState called synchronously in effect
  3. `react-hooks/refs`: Cannot access refs during render

- All resolved by eliminating refs/state tracking and using Framer Motion key-based animations instead.

## Verification

- `bun run lint` — 0 errors, 0 warnings
- Dev server stable — 200 responses, no runtime errors
- Component properly exported as `AchievementBadges`
