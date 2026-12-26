---
description: "Tasks for planning a session by position (019)"
---

# Tasks: Plan a session by position

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ui-and-storage.md](contracts/ui-and-storage.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic, plus a few
high-value component tests. Plans are seeded by the day, so planner tests sweep many dates, given as
`today` strings.

**Organization**: One phase per user story. US2 builds on the Position choice from US1.

**Running tests**: from PowerShell (`npm.cmd test`), never from Git Bash. Format named files only.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Before any change to `src/planner/`, save the plans the current code makes, as in [quickstart.md](quickstart.md): with a temporary test file, run `makePlan` for every session type, every focus, 10, 20 and 45 minutes, 14 dates, for `DEFAULT_PROFILE`, an advanced profile with all equipment, and a profile that goes easy on knees and wrists; also run `swapItem` on the first main item of each. Write the results as JSON to the scratchpad folder, outside the repository, then delete the temporary test. Nothing from this task is committed.

---

## Phase 2: Foundational (the placement rule)

**Purpose**: the pure rule both stories use.

- [X] T002 [P] Create `src/exercises/position.test.ts` (failing first): on the real library, `placeOf` gives `standing` for the standard goblet squat, `chair` for the standard chair dip and the easier cat-cow, and `mat` for the standard cat-cow, glute bridge, butterfly and boat pose; `isPositionChoice` accepts the four values and refuses `kneeling`, `''`, `null` and `3`; no position name is also a focus name (ids can't collide).
- [X] T003 Create `src/exercises/position.ts`, modelled on `src/exercises/focus.ts`: `type Place = 'standing' | 'chair' | 'mat'`; `type PositionChoice = 'any' | Place`; `POSITION_ORDER` (any, standing, chair, mat); `POSITION_LABEL` ("Any position", "Standing only", "Chair only", "Mat only"); `POSITION_WORD` (lower case); `isPositionChoice(x: unknown): x is PositionChoice`; `placeOf(e: Exercise, v: Version): Place`, using the version's own position and equipment when set, else the exercise's: standing → `standing`; seated → `mat` when the equipment includes `mat`, else `chair`; kneeling or lying → `mat`. Make T002 pass.
- [X] T004 [P] In `src/exercises/exercises.test.ts`, add a content rule for every version of every exercise: a seated version lists exactly one of `chair` and `mat`; a kneeling or lying version lists `mat`; a standing version doesn't list `mat`. All hold for the current library.
- [X] T005 In `src/planner/routines.ts`, add `places: Place[]` to `RoutineDef`: calm, strength and weekend `['standing', 'chair', 'mat']`; desk `['standing', 'chair']`; cardio `['standing']`.

**Checkpoint**: `npm.cmd test` passes; the app behaves as before.

---

## Phase 3: User Story 1 - Plan a session in one position (P1) 🎯 MVP

**Goal**: A Position choice on Today gives a plan whose every exercise is in that position. Plans are
kept per position, and Any position is unchanged.

**Independent Test**: Quickstart browser steps 1–6, 9 and 10.

### Planner

- [X] T006 [US1] In `src/planner/plan.test.ts`, add a failing `describe('position (019)')` on `allExercises`. One `it.each` row per session type and place it lists, to keep each test short:
  - (a) at least 200 plans per row over dates, lengths, generations and several profiles (default, mat, chair and wall at intermediate level, all equipment and advanced, go easy on knees and wrists, avoid knees): every item in all three parts has `placeOf` equal to the position, also after `swapItem` on each part (SC-001);
  - (b) no item's version ranks above the version `chooseVersion` gives the same person without a position (SC-004); name the kettlebell halo with Mat only as an explicit case;
  - (c) 5, 10, 15 and 20 minutes with a mat, chair and wall are never `shortOfTime` (SC-002);
  - (d) `position: 'any'` and an absent position give equal results, and so does a position the session type doesn't list (Cardio with `chair`) (SC-003);
  - (e) focus and position together: with a pair that has fewer than three fitting main exercises, the plan carries `focusNote(focus)` and every item is still in position (FR-006);
  - (f) `repairPlan` replaces an item marked "not for me" with one in position;
  - (g) Chair only with no chair in the profile gives `insufficient`;
  - (h) each session type's `places` matches the planner in both directions: with all equipment, a place it lists makes a plan, and a place it doesn't list would leave no usable main exercise.
- [X] T007 [US1] In `src/planner/plan.ts`: add `position?: PositionChoice` to `PlanInput`; export `effectivePosition(input: Pick<PlanInput, 'position' | 'routine'>): PositionChoice` (Any when absent or when `ROUTINES[routine].places` doesn't include it); give `chooseVersion` a fourth parameter `position: PositionChoice = 'any'`. It finds the usual version exactly as now, and for Any returns it. Otherwise it returns the first version, in the same order of preference and passing the same checks, with `placeOf` equal to the position and a rank not above the usual one (easier < standard < harder), else null. `eligible` takes an optional `position` in its input and passes it on, and `context()` passes the effective one. Don't change the seed, `unfit` or `src/sets/freshen.ts`. Make T006 pass with every existing planner test green.
- [X] T008 [US1] Compare with T001: run the same temporary test against the changed planner, once without a position and once with `any`. Both must equal the saved JSON exactly. Delete the temporary test and report the number of plans compared.

### Kept plans, links and rules

- [X] T009 [P] [US1] In `src/data/repo/plans.ts`: `planId(routine, minutes, focus = 'full', position = 'any')` adds `-${position}` last, only when it is not `any`; add `position: PositionChoice` to `KeptPlan`; `fromData` reads an absent or unknown value as `any`; `savePlan` writes it. Extend `src/data/repo/plans.test.ts` with the four ids in [data-model.md](data-model.md).
- [X] T010 [P] [US1] In `src/app/router.ts`: add `position?: PositionChoice` to `PlanParams`; `parsePlan` reads `p`, ignoring `any` and unknown values; `planQuery` writes `p` only for a position other than Any. Extend `src/app/router.test.ts`: a round trip for the plan and player links, with and without a focus; `p=any`, `p=kneeling` and `p=` give no position.
- [X] T011 [P] [US1] In `firestore.rules`, plans block: add `&& request.resource.data.get('position', 'any') in ['any', 'standing', 'chair', 'mat']` and update the id in its comment. In `tests/rules/firestore.rules.test.ts`, after 36b, add 36c (each known position is accepted, a plan without the field is accepted, and an update of it too) and 36d (`kneeling`, `3` and `null` are refused).
- [X] T012 [US1] In `src/planner/usePlan.ts` (after T007, T009 and T010): change the signature to `useKeptPlan(params: PlanParams, profile, history)`; work out the effective focus and position, use both in `planId`, the planner input and the plan written by `fresh`. Fix the endless "Planning…": when `insufficient` is set for this id and either there is no live plan or the repaired plan has no items left, return `insufficient`. Update the calls in `src/screens/PlanView.tsx` and `src/player/PlanPlayer.tsx`, and add `position: 'any'` to the kept plans in existing tests.

### Screens

- [X] T013 [US1] In `src/screens/Today.tsx`: add `position` to `pick`, kept by every setter including `pickRoutine`; add a "Position" section with `role="group" aria-label="Position"` and a chip per `POSITION_ORDER` after Focus, shown for Cardio too; the main button ends with `, ${POSITION_WORD}` and the link carries the position when it isn't Any; the planned-session card shows the label after the focus, and `keptParams` includes it. Extend `src/screens/Today.test.tsx`: Any position is selected first; choosing Standing only changes the button text and the link (`p=standing`), with and without a focus; the choice survives a change of session type and time; the card and its Start and Review links carry the position.
- [X] T014 [US1] In `src/screens/PlanView.tsx`: add the position to the title; use the texts in [contracts/ui-and-storage.md](contracts/ui-and-storage.md) for a shorter plan and for no plan, with a "Plan it in any position" link to the same params without the position (in place of the other session type suggestion); leave the date out of the suggested set name when the name would pass 60 characters. In `src/player/PlanPlayer.tsx`, pass the params through. Extend `src/screens/PlanView.test.tsx`: a plan with a position has the right id, field and title; the set name includes the position, and stays within 60 characters for Weekend longer, Mobility & stretching, Standing only; the "no plan" message and its link; a kept Chair only plan with no chair in the profile shows that message rather than "Planning…"; texts without a position are unchanged.

**Checkpoint**: Quickstart browser steps 1–6, 9 and 10.

---

## Phase 4: User Story 2 - Only offer positions that can work (P2)

**Goal**: Today shows only the positions that suit the session type and the profile's equipment.

**Independent Test**: Quickstart browser steps 7 and 8.

- [X] T015 [US2] In `src/planner/routines.ts`, add `offeredPositions(routine: RoutineId, equipment: readonly Equipment[]): PositionChoice[]`: `any`, then the session type's `places`, without `chair` or `mat` when the equipment lacks it. In a new `src/planner/routines.test.ts`, check it against the User Story 2 table with a chair and mat, without a chair, and without a mat.
- [X] T016 [US2] In `src/screens/Today.tsx`, show only `offeredPositions(routine, profile.equipment)`; the position in effect is the pick when it is offered, else Any, and the pick itself is kept. Extend `src/screens/Today.test.tsx`: Desk break has no Mat only; Cardio has Any and Standing only; no Chair only without a chair; Mat only, then Desk break (Any position, no `p` in the link), then Strength keeper (Mat only again).

**Checkpoint**: Quickstart browser steps 7 and 8.

---

## Phase 5: Polish and review

- [X] T017 [P] In `AGENTS.md`: add `position.ts` (019) to the `src/exercises/` layout line and the position to the `src/planner/` line; in "Adding exercises", say that a seated version lists either a chair or a mat, because that decides whether it counts as Chair only or Mat only.
- [X] T018 Run `npm.cmd test`, `npm.cmd run test:rules` (Java 21), `npm.cmd run lint`, `npm.cmd run format:check` and `npm.cmd run build`. Check the documents and the diff for personal details: the repository is public.
- [X] T019 Do all ten browser steps in [quickstart.md](quickstart.md) at 360 × 640 and 820 × 1180 with the emulators. Check for sideways scrolling and console errors (SC-006). Stop the servers afterwards.
- [X] T020 Give the owner a short summary with screenshots of Today and a standing-only plan. After their go-ahead: commit, push, open the pull request. Don't merge it.

---

## Dependencies & Execution Order

- **T001** comes first: once the planner changes, the saved plans can no longer be made.
- **Phase 2** blocks both stories: T002 → T003 → T005; T004 any time.
- **US1**: T006 → T007 → T008. T009, T010 and T011 need only T003. T012 needs T007, T009 and T010.
  T013 needs T009 and T010. T014 needs T012.
- **US2**: T015 needs T005; T016 needs T013 and T015.
- **Polish**: T017 any time after US2; T018 → T019 → T020.

## Parallel Example

```text
After T003:  T009 plans.ts · T010 router.ts · T011 firestore.rules
After T012:  T013 Today.tsx · T014 PlanView.tsx
```

## Implementation Strategy

1. **MVP**: US1 can be merged on its own. An impossible combination ends with a clear message, or is
   planned as Any position.
2. **One pull request** for both stories is recommended: US2 is two small tasks and removes those
   dead ends.
3. If T006 (c) fails for a combination, tell the owner which one and by how much. Don't relax the
   position.
