---
description: "Tasks for a varied Weekend longer (024)"
---

# Tasks: A varied Weekend longer

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic. Write each test
first and see it fail.

**Organization**: One phase per user story. US2 and US3 build on US1.

**Running tests**: from PowerShell (`npm.cmd test`), never from Git Bash. Format named files only.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Before changing any code, save the plans that `makePlan` in `src/planner/plan.ts` makes now for `calm`, `desk`, `strength` and `cardio`: every focus, 10 and 30 minutes, 10 fixed days, generation 0, for the default profile, no equipment, all equipment, and yoga with mobility set to `lots`. Keep the script and its output outside the repository. A script that imports from `src/` can be bundled with `npx rolldown <file> --file <out.mjs> --platform node`.

There is no foundational phase: US1 adds the one field the others use.

---

## Phase 2: User Story 1 - A bit of everything (P1) 🎯 MVP

**Goal**: the main part of a Weekend longer is spread over the types, and the description says so.

**Independent Test**: plan 35 minutes on many days, with different types set to Lots, and count the types.

- [X] T002 [US1] In `src/planner/plan.test.ts`, add `describe('a varied weekend (024)')` with failing tests on `allExercises`. Use fixed `today` strings for 200 days, an empty history, and these profiles: the default, no equipment, all equipment, and all equipment with `lots` for yoga and mobility, tai chi, strength, and cardio.
  - (a) at 20 and 35 minutes every main part has at least five techniques, and none is more than 40% of it (SC-002);
  - (b) default profile, 35 minutes: tai chi is 10–25% of all main exercises (SC-003);
  - (c) for yoga, tai chi and strength, all equipment, 35 minutes: the technique's share with `lots` is higher than with every technique at `some` (FR-003).

  Share the plans between tests and give the sweep a longer timeout, as the focus sweep does. In `src/planner/routines.test.ts`, check that the weekend's `techniqueBoost` is empty and its `hint` is "Longer, with a bit of everything".
- [X] T003 [US1] In `src/planner/routines.ts`, add `mainMix?: Technique[]` to `RoutineDef` with a comment: the main part is spread over the techniques, with at least one of each of these (024). For `weekend`: the new `hint`, `techniqueBoost: {}` and `mainMix: ['strength', 'cardio']`.
- [X] T004 [US1] In `src/planner/plan.ts`, add `mainTechniques: Technique[]` to `PickState`: empty at the start of `makePlan`, extended with each main pick in `pickOne`, and in `bestAlternative` filled from the other main items (skip exercises no longer in the library). In `score`, after `techniqueBoost`, when `routine.mainMix` is set and `st.phase` is `main`, subtract the number of entries equal to the exercise's technique. Make T002 pass.

**Checkpoint**: US1 works alone.

---

## Phase 3: User Story 2 - Always some cardio and some strength (P1)

**Goal**: even a 10-minute Weekend longer has both.

**Independent Test**: plan 10 minutes on many days and check each main part.

- [X] T005 [US2] In the same `describe` in `src/planner/plan.test.ts`, add failing tests:
  - (a) for all T002 profiles, 200 days, at 10, 20 and 35 minutes, every main part has cardio and strength (SC-001);
  - (b) a plan is still made, without the missing type, with cardio at `none`, with `position: 'chair'` (no cardio), and with the `mobility` focus (no cardio or strength);
  - (c) with a strength class in `covered`, 10-minute plans don't all have strength, `notes` still says "Lighter on strength", and every one has cardio.
- [X] T006 [US2] In `score` in `src/planner/plan.ts`, next to the T004 rule: when the main part has no exercise of this technique yet, the technique is in `routine.mainMix`, and no entry in `input.covered` has that type, add 100. Name the constant and say in its comment that it outweighs every other term, so the exercise is picked first and trimmed last.

**Checkpoint**: US1 and US2 give the whole request.

---

## Phase 4: User Story 3 - Swaps keep the mix (P2)

**Goal**: swapping the only cardio or strength exercise offers the same type first.

**Independent Test**: do that in many plans and look at the first alternative.

- [X] T007 [US3] In the same `describe` in `src/planner/plan.test.ts`, over 60 days of 20-minute plans (longer ones always have two or more strength exercises) with yoga and mobility at `lots`: when the main part has exactly one cardio exercise, `swapItem` on it gives another cardio exercise. For exactly one strength exercise, it gives another strength exercise whenever an unused one that fits is at the same station. Assert that both cases occur. No code is expected beyond T004 and T006; if a case fails, read that plan before changing the tiers of 022.

---

## Phase 5: Polish and review

- [X] T008 [P] In `AGENTS.md`, extend the `src/planner/` layout line: `mainMix` (024) spreads a session type's main part over the techniques and guarantees the listed ones; only Weekend longer uses it.
- [X] T009 Compare with the T001 baseline: the plans must be identical (SC-004). Report any difference; don't adjust the baseline.
- [X] T010 Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` and `npm.cmd run build`. Existing tests should pass unchanged. Check the documents and the diff for personal details: the repository is public.
- [X] T011 Do the six browser steps in [quickstart.md](quickstart.md) at 360 × 640 and 820 × 1180 with the emulators. Check for console errors. Stop the servers afterwards.
- [X] T012 Give the owner a short summary with a screenshot of a 35-minute Weekend longer. Commit, push and open the pull request only after their go-ahead. Don't merge it.

---

## Dependencies & Execution Order

- T001 comes before any code change.
- T002 → T003 → T004 → T005 → T006 → T007: they share `plan.ts` and `plan.test.ts`, so nothing here runs in parallel.
- T008 any time after T006. T009 → T010 → T011 → T012 at the end.

## Implementation Strategy

1. **MVP**: US1 with US2, in one pull request with US3.
2. If a sweep fails on a few days, read those plans before changing a number or a limit.
