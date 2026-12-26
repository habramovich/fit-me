# Implementation Plan: Back batch 12, hips, back and upper body

**Branch**: `018-back-batch` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/018-back-batch/spec.md`

## Summary

Ten new exercises (library 119 → 129) as batch 12. The figure gains three small optional abilities that
these exercises need: showing which way a hand points, staying longer in a pose during repetitions, and
passing a strap behind the body. The planner, stored data and rules do not change.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: none. Exercises are static data; mat, chair, wall and strap are already equipment choices.

**Testing**: Vitest. `geometry.test.ts` (fingertips, hold share, strap behind); `exercises.test.ts` (existing
content rules on the ten, gear drawn when needed, counts); `plan.test.ts` (missing gear never gives a harder
version, no plan uses gear the person lacks, Desk break offers its four). Figures by render and review.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: animation stays smooth; at most two short lines more per frame

**Constraints**: works offline; figures without the new fields must draw exactly as today

**Scale/Scope**: 10 new exercise files, about 8 files outside `data/`

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and checklist. Two table cells were corrected while planning (research R7). |
| II. Smallest Useful Slice | Pass | Story 1 needs only the hold share. Story 2 adds the other two abilities. Either can ship alone; one merge is planned. |
| III. Simplicity / YAGNI | Pass | Three optional fields, each needed by an exercise in this batch. No planner change, no dependency, no top-down view (research R4). |
| IV. Test What Matters | Pass | Pure geometry is unit-tested; the missing-gear rule is tested over every gear combination. |
| V. Private & Synced | Pass | Nothing new stored or shared. Docs name no users: the repository is public. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for decisions, [data-model.md](data-model.md) for types and every exercise's
settings, and [contracts/figure-additions.md](contracts/figure-additions.md) for how to use the new fields.

**Hold share** (`types.ts`, `geometry.ts`, `Figure.tsx`), story 1
- `FigureSpec.holdShare`; `timingFor(pace, count, secondsPerRep, holdShare = 0.25)` uses it for the slow
  pace only. `Figure` passes `spec.holdShare`.

**Fingertips** (`types.ts`, `geometry.ts`, `Figure.tsx`), story 2
- `Limbs.fi`, interpolated in `lerpLimbs` when both poses have it. Both styles draw a short line from the
  wrist to it: Classic in the arm colour, Doodle in ink.

**Strap behind the body** (`types.ts`, `geometry.ts`, `Figure.tsx`), story 2
- `Props.strap.at`; pure `strapBehind(strap, transition)`. When true, the strap is drawn before the body
  instead of after it.

**Content** (`src/exercises/data/*.ts`, `index.ts`)
- Ten files per data-model.md, appended with a comment, story 1's five first.

**Tests that must change with the new batch**
- `exercises.test.ts`: the batch 11 count becomes "up to batch 11"; the Stretching and Mobility lists gain
  the new ids; the breath rule for repeated side-view moves allows long-held poses (research R2).
- `plan.test.ts`: the 017 tests that filter `batch >= 10` are limited to batches 10 and 11, except the
  missing-gear test, which keeps covering every later batch.

**Docs**: `AGENTS.md` (the three fields), the 002 data-model doc.

## Project Structure

### Documentation (this feature)

```text
specs/018-back-batch/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── figure-additions.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── types.ts                 # Limbs.fi, FigureSpec.holdShare, Props.strap.at
│   ├── index.ts                 # register batch 12
│   ├── exercises.test.ts        # content rules
│   └── data/                    # 10 new files
├── figure/
│   ├── geometry.ts              # timingFor, lerpLimbs, strapBehind (+ test)
│   └── Figure.tsx               # draw them (+ test)
└── planner/plan.test.ts         # missing gear, Desk break
specs/002-exercise-library-player/data-model.md
AGENTS.md
```

**Structure Decision**: the existing single Vite project; no new folders.

## Complexity Tracking

No violations.
