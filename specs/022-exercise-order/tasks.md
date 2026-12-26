---
description: "Tasks for a better order of exercises (022)"
---

# Tasks: A better order of exercises

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ordering.md](contracts/ordering.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic, plus a few
high-value component tests. Write each test first and see it fail.

**Organization**: One phase per user story. US1 and US2 stand alone; US3–US5 build on US1.

**Running tests**: from PowerShell (`npm.cmd test`), never from Git Bash. Format named files only.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Before changing any code, save the plans that `makePlan` in `src/planner/plan.ts` makes now, to compare with in T017: every session type and focus, 10, 20 and 45 minutes, 14 fixed days, generation 0, with the default profile, all equipment at intermediate level, no equipment, and cardio set to `lots`; no `phasePrefs`. Keep the script and its output outside the repository. A script that imports from `src/` can be bundled with `npx rolldown <file> --file <out.mjs> --platform node`. If the code has already changed, make the baseline from commit `f69f20b`.

---

## Phase 2: Foundational (the four places)

**Purpose**: every ordering rule needs to know where an exercise version is done.

- [X] T002 In `src/exercises/position.ts`, add `Station = 'standing' | 'wall' | 'chair' | 'mat'`, `STATIONS` (all four) and `stationOf(exercise, version)`, following the first table in [contracts/ordering.md](contracts/ordering.md); the first match wins and the version's own position and equipment win over the exercise's. `placeOf` and the Position choice don't change. Tests first, in `src/exercises/position.test.ts`: one real exercise per row, including butterfly (mat), wall sit (wall) and sit to stand (chair); a lying version that needs a wall is mat; a standing version that holds a chair is chair. In `src/exercises/exercises.test.ts`: every version of every cardio exercise is at station `standing`.

**Checkpoint**: `npm.cmd test` passes; the app behaves as before.

---

## Phase 3: User Story 1 - The main part goes place by place (P1) 🎯 MVP

**Goal**: in a new or reshuffled plan, the main exercises are in blocks by place, stretches last in each
block, and the first place varies by day.

**Independent Test**: plan 30-minute sessions of each type on several days; no main part returns to a
place it has left.

- [X] T003 [US1] Create `src/planner/order.test.ts` (failing first), with items built from the real library:
  - (a) a mixed list (wall, mat, wall, standing, mat) comes out with each station in one run, and with the same items, each still the same object;
  - (b) within a block, each technique is in one run, techniques come in the order they first appear, and stretching is last;
  - (c) the same seed gives the same order; 30 seeds give more than one first station;
  - (d) `followsOrder('main', …)` is true for every result of `arrange` and false for the list in (a) before it;
  - (e) an item whose exercise isn't in the library doesn't throw in either function.
- [X] T004 [US1] Create `src/planner/order.ts` (pure): `arrange(items, byId, { routine, seed })` and `followsOrder(phase, items, byId)`, generic over items with `exerciseId`, `version` and `phase`. For now only the main part is arranged: shuffle `STATIONS` with `seededRandom(seed)`, group by station, then by technique with stretching last. Keep the main part's ordering in its own function that takes the station order as an argument (T013 reuses it). Warm-up and cool-down pass through unchanged. `followsOrder` checks that no station comes back. Make T003 pass.
- [X] T005 [US1] In `src/planner/plan.ts`, end `makePlan` with `arrange`, before the items are mapped to the result. Its seed is `hashSeed` of the plan's own seed text plus `|order`, so put that text in one helper shared with `context`; the existing draws must not change. Extend `src/planner/plan.test.ts` on the real library: 200 days for each session type, 10 and 30 minutes, for the default profile, all equipment and no equipment: every main part passes `followsOrder` (SC-001); 30-minute Strength keeper with all equipment changes place at most 2.5 times on average (SC-002); over 30 days of a 30-minute Calm morning more than one place comes first (SC-005); the same input gives the same order twice.

**Checkpoint**: US1 works alone.

---

## Phase 4: User Story 2 - No cardio in the cool-down (P1)

**Goal**: cardio never gets into a cool-down by planning, swapping, repairing or a suggestion.

**Independent Test**: swap each cool-down exercise through all its alternatives and go through every idea in
Try something new, also with a Cool-down pick on a cardio exercise.

- [X] T006 [P] [US2] Create `src/exercises/parts.ts` (pure) and `src/exercises/parts.test.ts` (first): `offeredParts(exercise)` gives all three parts in session order, without `cooldown` for cardio; `pickedParts(exercise, phasePrefs)` gives the stored picks limited to those, or undefined when none is left. Test cardio with picks `['cooldown']` (undefined), `['warmup', 'cooldown']` (`['warmup']`) and none, and a stretch with `['cooldown']` (unchanged).
- [X] T007 [US2] In `src/planner/plan.ts`: at the top of `fitsPhase`, return false for cardio in a cool-down, and for cardio in the warm-up when `routine.id` is `calm`, before `relaxed` and the picks are considered. Read picks through `pickedParts` in `context`. In `bestAlternative`, compare candidates by tier before score: those meant for the part (`fitsPhase` without `relaxed`) before the others. Extend `src/planner/plan.test.ts`:
  - with `phasePrefs` putting March in place in `cooldown` and Step touch in `warmup` and `cooldown`, 100 generations of each session type at 15 and 30 minutes have no cardio in the cool-down (SC-003);
  - 20 swaps in a row on every cool-down item, and a repair of each, never give cardio;
  - swapping gives every exercise meant for the part before any other;
  - with a gentle cardio exercise added to the library, also when picked for Warm-up, no Calm morning warm-up has cardio, while a Strength keeper warm-up still can.
- [X] T008 [US2] In `src/sets/freshen.ts`, read picks through `pickedParts` in `candidateOf`, `scoreOne` and `weakness`; `fitsPhase` already keeps cardio out. Extend `src/sets/freshen.test.ts`: over 25 plans of each session type plus a hand-made set, with no equipment, with cardio `lots`, and with a Cool-down pick on cardio, `suggest` and 6 rounds of `anotherIdea` never offer cardio for the cool-down. If an existing test gives cardio a Cool-down pick, compare with `pickedParts` instead of the raw picks.
- [X] T009 [US2] In `src/screens/ExerciseDetail.tsx`, "I like this as" offers `offeredParts` and shows the picks from `pickedParts`. The line below it and the default part of Add to set use the same picks. Extend "Exercise page" in `src/screens/SavedSets.test.tsx`: March in place has no Cool-down button in that group; with a stored `['cooldown']` pick it shows "No preference"; choosing Warm-up then saves `['warmup']`; cat-cow still offers all three.

**Checkpoint**: US2 works alone. With US1 this is the first useful release.

---

## Phase 5: User Story 3 - Cardio is one block, after a start (P2)

**Goal**: outside Cardio sessions, the main part's cardio is one block after 1–3 other exercises.

**Independent Test**: plan 30-minute Desk breaks until one has cardio in the main part and check where it is.

- [X] T010 [US3] In `src/planner/order.ts`, follow steps 1–5 of "Main part of a new plan" in [contracts/ordering.md](contracts/ordering.md), and extend `followsOrder` for a main part as written there, with its one exception. Tests first, in `src/planner/order.test.ts`:
  - (a) two chair, two wall and two cardio exercises: the cardio is one block after two exercises;
  - (b) a station with 1–3 exercises opens even when the shuffle puts a bigger one first;
  - (c) if standing doesn't open, the other standing exercises come straight after the cardio;
  - (d) five standing exercises and cardio only: three, the cardio, then two;
  - (e) four or more mat and four or more wall exercises, none standing: the cardio splits the first block after its third exercise, and `followsOrder` accepts it;
  - (f) only cardio: the picked order is kept, and `followsOrder` is true;
  - (g) `followsOrder` is false for cardio first, for cardio after four exercises, for two cardio blocks, and for a split block when another block has three or fewer.
- [X] T011 [US3] In `src/planner/plan.test.ts`, extend the T005 sweep with a profile that has cardio `lots`: every main part passes `followsOrder`, and outside Cardio sessions any cardio in it is one block with 1–3 exercises before it whenever there are others (SC-004). Assert that the sweep contains such plans, so it can't pass on none. A Cardio session's main part is still all cardio.

**Checkpoint**: new plans follow all the main-part rules.

---

## Phase 6: User Story 4 - Changes keep the order (P2)

**Goal**: swaps, repairs and accepted suggestions don't bring the jumping back.

**Independent Test**: swap one main exercise ten times and check the order after each; accept an Add in a
saved set and see it land beside its place.

- [X] T012 [US4] In `src/planner/order.ts`, export `blockOf(exercise, version)` (`'cardio'` or the station) and add `positionFor(phase, rest, item, from, byId)`: the index nearest `from` where inserting `item` into the part's other items passes `followsOrder`, the earlier one on a tie, or null. Tests first, in `src/planner/order.test.ts`: the same block gives `from`; another station's exercise lands next to its block; an exercise at a station not in the part goes between two blocks; null when the only exercise before the cardio would leave and every position breaks the order.
- [X] T013 [US4] In `src/planner/plan.ts` (after T007 and T012):
  - `bestAlternative` uses the four tiers in [contracts/ordering.md](contracts/ordering.md) and also returns the position in the plan. If the part followed the order before, a candidate with no valid position is out; if it didn't, the position is the old one's.
  - `swapItem` and `repairPlan` insert the new item at that position. `passed` stays with the item. The other items keep their order.
  - `repairPlan` works through the unusable items by identity, because indexes can shift. When it removes an item from a main part that followed the order and no longer does, it arranges that part again with the stations in their current order.

  Extend `src/planner/plan.test.ts`: for 40 days of each session type at 30 minutes, 10 swaps in a row on each main exercise (follow it by its `passed` list, not its index) keep `followsOrder` true and the others in their order (FR-009); same-block alternatives come before others meant for the part (FR-008); a plan deliberately put out of order changes only at the swapped index; repairing two unusable items at once leaves none unusable and keeps the order; removing the only exercise before the cardio still leaves 1–3 before it. The existing swap and repair tests follow index 1 or 0: change them only if an exercise legitimately moves.
- [X] T014 [P] [US4] In `src/sets/edit.ts`, give `addItem` an optional position within the part (default: the end). In `applySuggestion` in `src/sets/freshen.ts` (after T008 and T012), an Add goes after the last item of the same block in its part, else after the last one at the same station, else at the end; a Replace stays in place. Tests: `src/sets/edit.test.ts` for the position, a full set and the default; in `src/sets/freshen.test.ts`, change "adds at the end of the part" to the new rule, with one case for each of the three, and check that the other items don't move and an item no longer in the library doesn't throw.

**Checkpoint**: the order survives every change the app makes.

---

## Phase 7: User Story 5 - Warm-up and cool-down go place by place too (P3)

**Goal**: no jumping between places inside the warm-up or the cool-down.

**Independent Test**: plan each session type and check both parts; a Calm morning still ends on a breath.

- [X] T015 [US5] In `src/planner/order.ts`, arrange the other two parts as in "Warm-up and cool-down of a new plan" in [contracts/ordering.md](contracts/ordering.md), and let `followsOrder` check that cardio in a warm-up is in one run. Remove the "Calm morning ends on a breathing move" step from `makePlan` in `src/planner/plan.ts`: `arrange` does it now. Tests first, in `src/planner/order.test.ts`: stations stay in the order they first appear; two cardio exercises in a warm-up are next to each other; in a Calm cool-down the first breathing exercise is last and its station's block is last, with no return to a place; other session types don't move a breathing exercise. In `src/planner/plan.test.ts`, the sweep checks all three parts, and the existing Calm morning and body scan tests pass unchanged.

---

## Phase 8: Polish and review

- [X] T016 [P] In `AGENTS.md`, extend the layout lines: `position.ts` with `stationOf` (022), `parts.ts` (which parts an exercise can be picked for; read picks with `pickedParts`, never from `phasePrefs` directly), and `order.ts` in `src/planner/` (the order of a new plan, and the check that swaps and repairs use). In "Adding exercises", say that every cardio version is standing, without a wall or chair (tested).
- [X] T017 Compare with the baseline from T001: for every saved plan, each part has the same exercises, versions and amounts, ignoring the order (SC-006, FR-012). Report any difference; don't adjust the baseline.
- [X] T018 Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` and `npm.cmd run build`. Check the documents and the diff for personal details: the repository is public.
- [X] T019 Do all eight browser steps in [quickstart.md](quickstart.md) at 360 × 640 and 820 × 1180 with the emulators. Check for console errors. Stop the servers afterwards.
- [X] T020 Give the owner a short summary with a screenshot of a 30-minute Strength keeper and of a Desk break with cardio. Commit, push and open the pull request only after their go-ahead. Don't merge it.

---

## Dependencies & Execution Order

- **Setup and foundation**: T001 → T002. T001 must come before any code change.
- **US1**: T003 → T004 → T005, after T002.
- **US2**: T006 → T007 → T008, and T006 → T009. Needs nothing from US1, but T005 and T007 change the same file.
- **US3**: T010 → T011, after US1.
- **US4**: T012 → T013 and T014, after US2 and US3.
- **US5**: T015, after T010 and T013 (same files).
- **Polish**: T016 any time after T015; T017 → T018 → T019 → T020.

## Parallel Example

```text
After T002:  T003 order.test.ts · T006 parts.ts
After T006:  T007 plan.ts · T009 ExerciseDetail.tsx
After T012:  T013 plan.ts · T014 edit.ts and freshen.ts
```

## Implementation Strategy

1. **MVP**: US1 and US2. They answer the two main complaints and could ship on their own.
2. **One pull request** for all five stories: they share two files, and US3 and US4 keep US1 true.
3. If a sweep fails on a few days, read those plans before changing a rule or a limit. If the rules in the
   contract conflict, ask the owner.
