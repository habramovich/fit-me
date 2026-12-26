# Implementation Plan: A better order of exercises

**Branch**: `022-exercise-order` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/022-exercise-order/spec.md`

## Summary

The planner keeps choosing exercises as it does now. A new pure step then puts them in order.

- **US1, US3, US5**: `arrange` runs last in `makePlan`: blocks by place, cardio as one block after 1–3
  exercises, stretches last in a block.
- **US2**: one rule in `fitsPhase` keeps cardio out of every cool-down, and out of a Calm morning's
  warm-up. Swap and repair stop treating all parts as equal. Cool-down picks on cardio are ignored.
- **US4**: swap and repair try the same part and place first, and only put an exercise where the order
  still holds. Try something new adds an exercise beside others in its place.

No new screen, dependency, stored field or rules change.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new

**Storage**: unchanged. The order of a kept plan is the order of its `items`, as today. Old Cool-down
picks on cardio stay stored and are ignored when read.

**Testing**: Vitest + React Testing Library. Planner tests sweep many days, because plans are seeded by
the day. Pin `Date` where a component test makes a plan.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: no noticeable delay when planning or swapping (at most 40 items and about 130
candidates)

**Constraints**: works offline; the same exercises and amounts as before (FR-012); never reorders a kept
plan or a saved set by itself

**Scale/Scope**: 2 new pure modules and about 5 changed files

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and its checklist are complete; the owner answered the open choices. |
| II. Smallest Useful Slice | Pass | US2 and US1 each work alone. US3–US5 build on US1. |
| III. Simplicity / YAGNI | Pass | One ordering step after the planner instead of new scoring rules. Places are derived, not stored. No headings, rounds or "put in order" button. |
| IV. Test What Matters | Pass | Order, parts, planner, swap, repair and set suggestions are unit-tested with day sweeps. One component test covers the exercise page. |
| V. Private & Synced | Pass | No new data and no rules change. |

Re-checked after design: still passes. Nothing for Complexity Tracking.

## Design

Reasons and measurements are in [research.md](research.md), shapes in [data-model.md](data-model.md),
and the exact rules in [contracts/ordering.md](contracts/ordering.md).

**Place** (`src/exercises/position.ts`)
- `Station` and `stationOf(exercise, version)`: mat, wall, chair or standing, the first that matches.
  `placeOf` and the Position choice (019) don't change.

**Parts** (`src/exercises/parts.ts`, new, pure)
- `offeredParts(exercise)`: all three parts, without Cool-down for cardio.
- `pickedParts(exercise, phasePrefs)`: the person's picks among those, or undefined when none is left.
  It replaces every direct read of `phasePrefs[id]` in the planner, freshen and the exercise page.

**Order** (`src/planner/order.ts`, new, pure)
- `arrange(items, byId, { routine, seed })`: orders all three parts of a new plan.
- `followsOrder(phase, items, byId)`: whether one part keeps the rules.
- `positionFor(phase, rest, item, from, byId)`: the valid position nearest `from`, or null.
- Exercises no longer in the library are skipped by the checks.

**Planner** (`src/planner/plan.ts`)
- `fitsPhase`: cardio never fits a cool-down, nor a Calm morning's warm-up, whatever `relaxed` or the
  picks say.
- `makePlan`: ends with `arrange`, which takes over the "Calm morning ends on a breath" step. The order
  has its own seed (the plan's seed plus `|order`), so the choice of exercises doesn't change.
- `bestAlternative`: candidates are compared by tier, then by score. The tiers are: own part and same
  block, own part, same block, the rest. In a part that follows the order, a candidate with no valid
  position is out.
- `swapItem` and `repairPlan` put the new exercise at its valid position, which is the old one's when
  the block is the same. In a part that doesn't follow the order (a plan kept from before), it
  always takes the old one's position.
- `repairPlan` goes through the unusable items by identity, not index, since items can now move. When
  it removes an item and that breaks the order, the main part is arranged again with its places in
  their current order.

**Try something new** (`src/sets/freshen.ts`, `src/sets/edit.ts`)
- Cardio stays out of the cool-down through `fitsPhase`; picks are read through `pickedParts`.
- `applySuggestion` for an Add inserts after the last item of the same block in the part, else after the
  last one in the same place, else at the end. `addItem` gains an optional position for this. A Replace
  still happens in place.

**Exercise page** (`src/screens/ExerciseDetail.tsx`): "I like this as" shows `offeredParts` and the picks
from `pickedParts`. The next change to the picks saves them without the ignored one.

**Docs**: `AGENTS.md` layout lines for `order.ts`, `parts.ts` and `stationOf`; the content rule that
every cardio version is standing, without a wall or chair.

## Project Structure

### Documentation (this feature)

```text
specs/022-exercise-order/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
├── contracts/
│   └── ordering.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── position.ts              # Station, stationOf (+ position.test.ts)
│   ├── parts.ts                 # new: offeredParts, pickedParts (+ parts.test.ts)
│   └── exercises.test.ts        # every cardio version is standing
├── planner/
│   ├── order.ts                 # new: arrange, followsOrder, positionFor (+ order.test.ts)
│   ├── plan.ts                  # fitsPhase, makePlan, bestAlternative, swapItem, repairPlan
│   └── plan.test.ts
├── sets/
│   ├── edit.ts                  # addItem at a position (+ edit.test.ts)
│   └── freshen.ts               # picks, place of an added exercise (+ freshen.test.ts)
└── screens/ExerciseDetail.tsx   # parts offered (+ SavedSets.test.tsx, which tests this page)
AGENTS.md
```

**Structure Decision**: the existing single Vite project, with two new pure modules.

**Operations**: merging deploys the app as usual. No index, setting, rules or data change. Kept plans
get the new order when they are next made or reshuffled.

## Complexity Tracking

No violations.
