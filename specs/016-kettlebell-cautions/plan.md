# Implementation Plan: Kettlebell batch 9, Take care notes, strap and blocks

**Branch**: `016-kettlebell-cautions` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-kettlebell-cautions/spec.md`

## Summary

A required Take care note on every exercise (with an optional per-version override), shown on the
exercise page and in the player's How to, which opens by itself the first time a person does an
exercise. Ten new single-bell kettlebell exercises (library 87 → 97) and harder versions of the
seven existing ones. Yoga strap and Yoga blocks join the equipment choices. One small figure
addition: a bell can pass between hands across keyframes. No new collection, no rules change, no
dependency.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: `users/{uid}.profile.equipment` may now hold `'strap'` and `'block'`. Additive; the
schema version stays; Firestore rules don't check equipment values. Exercises are static data.

**Testing**: Vitest. `exercises.test.ts` (caution on all 97, length, no safety words in steps and
cues, `at` length, kettlebell rule for the new ten); `machine.test.ts` (`isFirstTime`, `asksRating`
with `askAll`); `geometry.test.ts` (`bellAtPhase`); `plan.test.ts` (strap/block exclusion, level
and harder versions); component tests for the Take care note on the exercise page and in the
player (How to opens first time only). Figures by render and owner review.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: animation stays smooth; the bell anchor is one extra interpolation per frame

**Constraints**: works offline; How to opening must not move the player's controls on a phone

**Scale/Scope**: 10 new exercise files, 7 edited kettlebell files, `caution` added to 80 more
exercise files; about 12 files outside `data/`

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md, checklist; the owner's answers and clarification (option B) are in the spec. |
| II. Smallest Useful Slice | Pass | US1 (notes) ships alone; US2 (ten exercises) needs only the notes; US3 (harder versions) and US4 (strap/blocks) are independent. |
| III. Simplicity / YAGNI | Pass | Notes are one string field with the existing override pattern; strap/blocks reuse the planner's equipment check; the bell change is one optional field. No dependency. |
| IV. Test What Matters | Pass | First-time rule, bell anchor, equipment exclusion and content rules are unit-tested; two component tests for where the note shows. |
| V. Private & Synced | Pass | Reads the person's own past sessions (already read by 014); additive profile values; nothing shared. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for the decisions, [data-model.md](data-model.md) for shapes,
[contracts/take-care.md](contracts/take-care.md) for writing and placing notes and
[contracts/exercise-content.md](contracts/exercise-content.md) for the bell.

**Take care** (`types.ts`, `index.ts`, `ExerciseDetail.tsx`, `Review.tsx`, `PlayerScreen.tsx`,
`player.css`)
- `Exercise.caution` (required), `Version.caution?`; `cautionOf(e, v)` beside `equipmentOf`.
- Exercise page: a "Take care" note after the steps, before the breathing line. Facts show the
  selected version's equipment (`equipmentOf`), not the exercise's.
- Player: `HowTo` takes `caution` and `defaultOpen`; the panel lists Take care first. The note has
  its own small style (a muted icon, not an alarm colour).
- Review page: the note under each version's cues.

**First time** (`machine.ts`, `usePlayer.ts`)
- `PlayerState.askAll`; `initPlayer(items, known, askAll)`. `usePlayer` reads the past sessions
  whatever `askRating` is, and passes `askAll = askRating === 'all'`.
- `isFirstTime(s)` (pure, exported); `asksRating(s) = s.askAll || isFirstTime(s)`.
- `PlayerScreen` passes `defaultOpen={isFirstTime(state)}` to `HowTo`, which is keyed by the
  exercise, so the choice is made once when it appears.

**Existing safety text** (`chair-dip.ts`, `shoulder-rotations.ts`, `wall-angels.ts`,
`wrist-warm-up.ts`): reword steps and cues without it; put it in `caution`.

**Notes for the existing 80** (`src/exercises/data/*.ts`): one `caution` each, written to the
contract; the owner reviews them on the preview channel.

**Strap and blocks** (`types.ts`, `index.ts`, `profile/types.ts`, `profileSections.tsx`)
- `Equipment` gains `'strap' | 'block'`; labels in `EXERCISE_EQUIPMENT_LABEL` and
  `EQUIPMENT_LABEL`; both added to `EQUIPMENT` in `profileSections.tsx` (the compiler won't catch
  a missing entry there). The planner is unchanged.

**Search** (`index.ts`): `searchExercises` also matches equipment labels of the exercise and its
versions.

**Bell between hands** (`types.ts`, `geometry.ts`, `Figure.tsx`)
- `Props.bell.at?: BellHand[]`; `bellAtPhase(spec, pose, transition, k)` returns the anchor and
  whether it is behind the body; `Figure.tsx` uses it instead of `bellAt` + `hand === 'F'`.

**Content** (`src/exercises/data/*.ts`, `index.ts`)
- Ten new files per [data-model.md](data-model.md) and spec FR-006, appended as `// Batch 9 (016)`.
- Seven kettlebell files gain `harder` per research R8.
- `exercises.test.ts`: the kettlebell id list gains the ten; the Mobility list gains
  `around-the-world`; intermediate levels for the three.
- Doses are chosen in tasks, inside the library's rules.

**Docs**: `AGENTS.md` (caution required and how to write it, `bell.at`, strap and blocks), the 002
data-model doc (caution, equipment list).

## Project Structure

### Documentation (this feature)

```text
specs/016-kettlebell-cautions/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── take-care.md
│   └── exercise-content.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── types.ts                 # caution, Equipment, Props.bell.at
│   ├── index.ts                 # cautionOf, labels, search, register batch 9
│   ├── exercises.test.ts        # content rules
│   └── data/                    # 10 new files; 87 edited (caution, 7 harder versions)
├── figure/
│   ├── geometry.ts              # bellAtPhase (+ test)
│   └── Figure.tsx               # use it
├── player/
│   ├── machine.ts               # askAll, isFirstTime (+ test)
│   ├── usePlayer.ts             # always read history
│   ├── PlayerScreen.tsx         # How to: caution, defaultOpen (+ test)
│   └── player.css
├── planner/plan.test.ts         # strap/block, harder versions
├── profile/types.ts             # labels
└── screens/
    ├── profileSections.tsx      # equipment choices
    ├── ExerciseDetail.tsx       # Take care, version equipment (+ test)
    └── Review.tsx               # note under cues
AGENTS.md
```

**Structure Decision**: the existing single Vite project; no new folders.

## Complexity Tracking

No violations.
