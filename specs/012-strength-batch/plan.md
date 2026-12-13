# Implementation Plan: Strength batch 8

**Branch**: `012-strength-batch` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-strength-batch/spec.md`

## Summary

Twelve new exercises (library 75 → 87), `kettlebell` as a new equipment value, a kettlebell drawn
in the figure's hands, and one planner rule: an exercise above the person's level uses its easier
version. No new collection, no rules change, no dependency.

- Content: twelve files in `src/exercises/data/`, registered as batch 8.
- Types: `Equipment` gains `'kettlebell'`; `Props` gains `bell`.
- Figure: `<Figure>` draws the bell at the (interpolated) wrist or wrists, outside the two body
  renderers, so Classic, Doodle, thumbnails and the pose strip all get it.
- Planner: `chooseVersion` adds a level branch next to the existing go-easy one.
- Profile: Kettlebell in the equipment choices (setup and edit), off by default.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: `users/{uid}.profile.equipment` may now contain `'kettlebell'`. Additive; existing
profiles are untouched and the schema version stays. Exercises are static data in the repo.
Firestore rules don't validate equipment, so they are unchanged.

**Testing**: Vitest. `exercises.test.ts` validates every exercise; `plan.test.ts` gets the level
and kettlebell cases; `geometry.test.ts` gets the bell-anchor helper. Figures are checked by
render (`npm run render:figures`, both styles) and owner review.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: the animation stays smooth; the bell adds at most one small SVG group

**Constraints**: works offline; the library is bundled, so the bundle grows by twelve small modules

**Scale/Scope**: 12 exercises; files touched outside `data/`: about 10 (types, index, figure,
planner, profile, two screens, tests, docs)

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and checklist exist; owner's answers are in the spec's Input. |
| II. Smallest Useful Slice | Pass | US1 (bodyweight moves) ships alone; US2 (kettlebell) needs the equipment value and the bell drawing; US3 (level rule) is small and independent. |
| III. Simplicity / YAGNI | Pass | No dependency, no new module for the bell (one prop, one drawing helper), the level rule is one branch in an existing function. |
| IV. Test What Matters | Pass | Level rule, equipment exclusion and bell anchor are unit-tested; the library test validates all 85. |
| V. Private & Synced | Pass | Data stays in the person's own profile document; additive value; nothing new is read or shared. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for the reasoning, [data-model.md](data-model.md) for shapes and
[contracts/exercise-content.md](contracts/exercise-content.md) for the bell prop.

**Equipment** (`src/exercises/types.ts`, `src/profile/types.ts`, `src/screens/profileSections.tsx`,
`src/screens/ExerciseDetail.tsx`)
- Add `'kettlebell'` to the `Equipment` union. `HomeEquipment` follows automatically.
- Label "Kettlebell" in both label maps. Add it to the hand-written `EQUIPMENT` list in
  `profileSections.tsx` (the compiler can't catch that one). `DEFAULTS` stay mat, chair, wall.
- `plan.ts` already compares each version's equipment with the person's, so no kettlebell
  exercise is chosen without one (FR-005). Desk break's allow-list excludes it already.

**Bell in the figure** (`src/exercises/types.ts`, `src/figure/geometry.ts`, `Figure.tsx`, `Figure.css`)
- `Props.bell?: { hand: 'N' | 'F' | 'both'; hang: 'down' | 'arm' }`.
- Pure helper `bellAt(pose, bell)` in `geometry.ts`: returns the handle point and the centre of the
  bell's body. `down`: body straight below the hand. `arm`: body continues from elbow through
  wrist. `both`: midpoint of the two wrists.
- `Figure.tsx` draws a round body with a handle at those points. The F hand's bell goes before the
  body, N and both after it. Outline-only in Doodle. A new `--figure-bell` colour variable.

**Level rule** (`src/planner/plan.ts`)
- `LEVEL_RANK = { beginner: 0, intermediate: 1, advanced: 2 }`. In `chooseVersion`, when the
  exercise's rank is above the person's, `preferred = ['easier', 'standard']`, the same as go-easy.
  An exercise with no easier version still falls through to standard.

**Content** (`src/exercises/data/*.ts`, `index.ts`)
- One file per exercise, following [spec.md](spec.md) FR-003. Side view unless noted.
  Front view: kettlebell halo, and the kettlebell press if the arm path reads better from the front.
- Batch 7's last entry in `allExercises` is followed by a `// Batch 8` group of twelve.
- `Exercise.level` is `intermediate` for Push-up and Kettlebell swing only.
- `exercises.test.ts` "Mobility" list gains `kettlebell-halo` and `wrist-warm-up`.
- Doses (reps · range · sets, or seconds · range) are chosen in tasks, inside the library's rules.

**Docs**: `AGENTS.md` (bell prop, "primary area first", level now used), the 002 and 003
data-model docs (equipment list).

## Project Structure

### Documentation (this feature)

```text
specs/012-strength-batch/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── exercise-content.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── types.ts                 # Equipment + Props.bell
│   ├── index.ts                 # register batch 8
│   ├── exercises.test.ts        # Mobility list
│   └── data/                    # 12 new files
├── figure/
│   ├── geometry.ts              # bellAt (+ test)
│   ├── Figure.tsx, Figure.css   # draw the bell
├── planner/
│   ├── plan.ts                  # level rule
│   └── plan.test.ts             # level + kettlebell cases
├── profile/types.ts             # label
└── screens/
    ├── profileSections.tsx      # equipment choice
    └── ExerciseDetail.tsx       # label
AGENTS.md
```

**Structure Decision**: the existing single Vite project; no new folders.

## Complexity Tracking

No violations.
