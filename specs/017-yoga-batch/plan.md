# Implementation Plan: Yoga batches 10 and 11, strap and blocks in use

**Branch**: `017-yoga-batch` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/017-yoga-batch/spec.md`

## Summary

22 new yoga exercises in two batches (library 97 → 109 → 119). The figure learns to draw yoga blocks and a
strap. Seven poses that work without gear get a "With blocks" or "With a strap" line in How to, saying what
changes, shown only to a person who has the gear. The planner, stored data and rules do not change.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: none. Exercises are static data; `profile.equipment` already holds `strap` and `block` (016).

**Testing**: Vitest. `exercises.test.ts` (existing content rules on the 22, gear drawn when needed, gear-line
rules, counts, levels); `plan.test.ts` (missing gear never gives a harder version; intermediate poses for a
beginner; availability without strap and blocks); `geometry.test.ts` (block rectangles, strap lines);
component tests for the line on the exercise page and in the player. Figures by render and review.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: animation stays smooth; at most two rectangles and two lines more per frame

**Constraints**: works offline; the line in How to must not move the player's controls on a phone

**Scale/Scope**: 22 new exercise files, 5 edited ones, about 14 files outside `data/`

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and checklist; the owner's answer (option A) is in the spec. |
| II. Smallest Useful Slice | Pass | Story 1 ships alone with the blocks drawing. Story 2 adds the strap. Story 3 is one optional field. Two merges (research R8). |
| III. Simplicity / YAGNI | Pass | Two optional figure props and one optional version field. No planner change, no dependency. |
| IV. Test What Matters | Pass | The missing-gear rule is tested over every gear combination; geometry and content rules are unit-tested; two component tests. |
| V. Private & Synced | Pass | Nothing new stored or shared. Docs name no users: the repository is public. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for decisions, [data-model.md](data-model.md) for types, every exercise's
settings and the gear lines, and [contracts/yoga-content.md](contracts/yoga-content.md) for how to write them.

**Blocks** (`types.ts`, `geometry.ts`, `Figure.tsx`, `index.css`), story 1
- `Block`, `Props.blocks`; pure `blockRect(block)` gives x, y, width and height from the size.
- Drawn after the wall and chair, before the body. New `--figure-block` beside `--figure-bell`; Doodle uses
  the paper fill and ink outline.

**Strap** (`types.ts`, `geometry.ts`, `Figure.tsx`, `index.css`), story 2
- `Props.strap`; pure `strapLines(pose, strap)`. Drawn over the body from the current pose. New
  `--figure-strap`.

**Gear line** (`types.ts`, `index.ts`, `ExerciseDetail.tsx`, `PlayerScreen.tsx`, `Review.tsx`, `app.css`), story 3
- `Version.withGear`; `gearLine(version, equipment)` in `index.ts` returns the label and text, or null when
  the version has none or the person lacks the gear.
- Exercise page: a note after the steps, before Take care. Player: `HowTo` gets it as an optional prop, shown
  after Take care and before the range. A quiet style, so Take care stays the most visible.
- `PlayerScreen` gets `equipment` (default `[]`) from `Shell`, `PlanPlayer` and `SetPlayer`, as `askRating`.
- Whether How to opens by itself is unchanged (016).

**Content** (`src/exercises/data/*.ts`, `index.ts`)
- Batch 10, then batch 11, appended with a comment each, per data-model.md.
- `withGear` on the five existing poses, Triangle and Crescent lunge.
- `exercises.test.ts`: the batch 9 count becomes "up to batch 9"; new blocks for batches 10 and 11.

**Docs**: `AGENTS.md` (blocks, strap, gear line, missing-gear rule), the 002 data-model doc.

## Project Structure

### Documentation (this feature)

```text
specs/017-yoga-batch/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── yoga-content.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── index.css                    # --figure-block, --figure-strap
├── app/
│   ├── Shell.tsx                # pass equipment to the players
│   └── app.css                  # gear line style
├── exercises/
│   ├── types.ts                 # Block, Props.blocks, Props.strap, Version.withGear
│   ├── index.ts                 # gearLine, register batches 10 and 11
│   ├── exercises.test.ts        # content rules
│   └── data/                    # 22 new files, 5 edited
├── figure/
│   ├── geometry.ts              # blockRect, strapLines (+ test)
│   └── Figure.tsx               # draw them (+ test)
├── planner/plan.test.ts         # missing gear, levels, availability
├── player/
│   ├── PlayerScreen.tsx         # How to line (+ test)
│   ├── PlanPlayer.tsx           # pass equipment
│   └── SetPlayer.tsx            # pass equipment
└── screens/
    ├── ExerciseDetail.tsx       # line after the steps (+ test)
    └── Review.tsx               # line under the cues
AGENTS.md
```

**Structure Decision**: the existing single Vite project; no new folders.

## Complexity Tracking

No violations.
