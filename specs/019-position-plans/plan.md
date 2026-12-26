# Implementation Plan: Plan a session by position

**Branch**: `019-position-plans` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/019-position-plans/spec.md`

## Summary

A position choice that travels the same path as the focus (013): Today → link → planner → kept plan.

- **US1**: a pure rule places each exercise version (standing, chair or mat). Choosing a version for a
  person takes the position into account, so making, swapping and repairing a plan all follow it. Kept
  plans gain a position in their identity. Any position leaves every existing plan unchanged.
- **US2**: each session type lists the positions it can work with. Today offers those that also match
  the chair and mat in the profile.

No new screen, collection or dependency. One additive field on kept plans, with a matching rules
change and rules tests.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: `users/{uid}/plans/{id}` gains an optional `position`. The id gets a `-{position}` ending
for a position other than Any, so every plan kept before keeps its id. `schemaVersion` stays 1.

**Testing**: Vitest + React Testing Library; `firestore.rules` tests (Java 21). Planner tests sweep
many days, because plans are seeded by the day.

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: planning with a position costs the same as without

**Constraints**: works offline; Any position identical to today (FR-011); never changes a plan the
person has seen

**Scale/Scope**: 4 choices, 5 session types; 1 new module and about 8 changed files

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and its checklist are complete. |
| II. Smallest Useful Slice | Pass | US1 works alone: an impossible combination ends with a message. US2 then hides those combinations. |
| III. Simplicity / YAGNI | Pass | No dependency. Position is derived, not stored on exercises. No Library filter and no combined positions. |
| IV. Test What Matters | Pass | The placement rule, planner, plan identity, links and security rules are unit-tested. Component tests cover Today and the plan screen. |
| V. Private & Synced | Pass | Data stays in the person's own plan documents, and the new field is validated in `firestore.rules`. |

Re-checked after design: still passes. Nothing for Complexity Tracking.

## Design

Reasons are in [research.md](research.md), shapes in [data-model.md](data-model.md), and links, screen
texts and rules in [contracts/ui-and-storage.md](contracts/ui-and-storage.md).

**Placement rule** (`src/exercises/position.ts`, new, pure)
- `Place` is `standing`, `chair` or `mat`; `PositionChoice` is `any` or a `Place`.
- `placeOf(exercise, version)`: standing → `standing`; seated → `mat` when the version needs a mat, else
  `chair`; kneeling or lying → `mat`.
- Order, labels, lower-case words and `isPositionChoice`, as in `focus.ts`.

**Session types** (`src/planner/routines.ts`)
- `RoutineDef.places`: the places a session type can be planned in (the US2 table).
- `offeredPositions(routine, equipment)`: Any, then its places, without `chair` or `mat` when the
  profile lacks that item.

**Planner** (`src/planner/plan.ts`)
- `PlanInput.position?`. `effectivePosition(input)` is Any when the session type doesn't list it.
- `chooseVersion` takes the position. It first finds the usual version, as now. With a position, it
  then takes the first version, in the same order of preference, that is in that place and not harder
  than the usual one; otherwise the exercise is out.
- `eligible` passes it on, so candidates, the focus fallback, swap and repair need no change of their
  own. The seed is unchanged.

**Kept plans** (`src/data/repo/plans.ts`, `src/planner/usePlan.ts`, `firestore.rules`)
- `planId(routine, minutes, focus, position)`; `KeptPlan.position`, read as Any when absent or unknown.
- `useKeptPlan(params, profile, history)`: takes the plan parameters as one object instead of a fifth
  and sixth argument.
- Fix: a kept plan whose items can all no longer be used, and that can't be remade, now reports "not
  enough exercises". Today it stays on "Planning…" for good. This feature makes that easy to reach
  (a Chair only plan, then the chair is removed from the profile).

**Links** (`src/app/router.ts`): `PlanParams.position?`, query `p`, never written for Any.

**Today** (`src/screens/Today.tsx`): a Position chip group after Focus, also shown for Cardio. The
person's pick is remembered while they stay on Today; the choice in effect is Any when the pick isn't
offered. The main button and the planned-session card name the position.

**Plan screen** (`src/screens/PlanView.tsx`)
- The title adds the position. The "shorter than" and "not enough" messages name it, and the second
  offers the same session in any position.
- The suggested set name leaves out the date when it would pass the 60-character limit, so the
  position is never cut off.

**Player** (`src/player/PlanPlayer.tsx`): passes the plan parameters through.

**Docs**: `AGENTS.md` layout lines for `position.ts` and the planner; the content rule that a seated
version lists a chair or a mat.

## Project Structure

### Documentation (this feature)

```text
specs/019-position-plans/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-and-storage.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── position.ts              # new: Place, PositionChoice, placeOf (+ position.test.ts)
│   └── exercises.test.ts        # a seated version lists a chair or a mat
├── planner/
│   ├── routines.ts              # places per session type, offeredPositions
│   ├── plan.ts                  # position in chooseVersion and eligible
│   ├── usePlan.ts               # position in the kept plan's identity; the "Planning…" fix
│   └── plan.test.ts
├── data/repo/plans.ts           # planId, KeptPlan.position (+ plans.test.ts)
├── app/router.ts                # PlanParams.position (+ router.test.ts)
├── screens/
│   ├── Today.tsx                # Position chips, card, button (+ Today.test.tsx)
│   └── PlanView.tsx             # title, messages, set name (+ PlanView.test.tsx)
└── player/PlanPlayer.tsx
firestore.rules                  # plans: position validated
tests/rules/firestore.rules.test.ts
AGENTS.md
```

**Structure Decision**: the existing single Vite project, with one new pure module.

**Operations**: merging deploys the app and the rules together, as usual. No index, setting or data
change. The current rules already accept the extra field, so the order of deployment doesn't matter.

## Complexity Tracking

No violations.
