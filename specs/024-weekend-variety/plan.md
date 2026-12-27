# Implementation Plan: A varied Weekend longer

**Branch**: `024-weekend-variety` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/024-weekend-variety/spec.md`

## Summary

Weekend longer loses its tai chi preference. Its main part is spread over the types by a scoring rule, and
always gets a cardio and a strength exercise where possible. The description changes to match. About 15
lines in two files, plus tests.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new

**Storage**: unchanged. Kept plans stay as they are until remade or reshuffled.

**Testing**: Vitest. Planner tests sweep many days, because plans are seeded by the day.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: no noticeable delay when planning

**Constraints**: other session types give identical plans (FR-007)

**Scale/Scope**: 2 changed source files

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and its checklist are complete. |
| II. Smallest Useful Slice | Pass | US1 works alone; US2 adds one bonus; US3 comes from the same scoring. |
| III. Simplicity / YAGNI | Pass | One optional field on a session type. No new setting, screen or module. |
| IV. Test What Matters | Pass | Day sweeps over several profiles in the planner tests. |
| V. Private & Synced | Pass | No new data and no rules change. |

Re-checked after design: still passes. Nothing for Complexity Tracking.

## Design

Reasons and measurements are in [research.md](research.md).

**Session type** (`src/planner/routines.ts`)
- `RoutineDef` gains `mainMix?: Technique[]`: when present, the main part is spread over the techniques,
  with at least one of each listed.
- Weekend: `hint` "Longer, with a bit of everything", `techniqueBoost: {}`,
  `mainMix: ['strength', 'cardio']`.

**Planner** (`src/planner/plan.ts`)
- `PickState` gains `mainTechniques: Technique[]`, the techniques of the main exercises so far. `makePlan`
  adds to it with each main pick. `bestAlternative` fills it from the plan's other main items.
- In `score`, when the session type has `mainMix` and the part is main: subtract the number of main
  exercises of the same technique. If there is none yet, the technique is in `mainMix` and no class in
  `covered` has that type, add 100 (a named constant).
- No change to `fitsPhase`, trimming, tiers or ordering. The bonus stays in a picked item's score, so
  trimming drops others first. The random draws don't change.

**Unchanged on purpose**: `src/sets/freshen.ts` reads `techniqueBoost`, so sets saved from a Weekend longer
stop favouring tai chi without a code change. The reasons shown for exercises keep their wording.

**Docs**: the `src/planner/` line in `AGENTS.md`. The old line in the 003 spec stays as history; this spec
says it replaces it.

No `data-model.md` or `contracts/`: nothing stored changes and no interface is exposed.

## Project Structure

```text
specs/024-weekend-variety/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks

src/planner/
├── routines.ts          # mainMix; the weekend's hint and preference (+ routines.test.ts)
├── plan.ts              # PickState, score, makePlan, bestAlternative
└── plan.test.ts
AGENTS.md
```

**Structure Decision**: the existing single Vite project, no new module.

**Operations**: merging deploys the app as usual. No index, setting, rules or data change.

## Complexity Tracking

No violations.
