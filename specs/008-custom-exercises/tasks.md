# Tasks: Add Your Own Exercises

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/firestore-access.md](contracts/firestore-access.md)

**Tests**: included where the constitution requires them (domain logic, rules) plus form and
Library component tests.

**Update 2026-12-20**: rebased onto main (009–015). Tasks done in the work in progress are ticked;
rules rows moved to 51–61 (010 took 41–50); US4 (look it up) and US5 (drawn figure) added; T026–T028
cover features merged since (focus, Try something new, ready view and rating).

## Phase 1: Setup

- [x] T001 Add a second invited person `friend@example.com` to `invited` in scripts/seed-emulator.mjs

## Phase 2: Foundational (blocks all stories)

- [x] T002 In src/exercises/types.ts make `Version.figure` optional, add `Version.image?: string` (JPEG data URL) and `Exercise.addedBy?: { uid: string; name: string }`; keep the figure-required check for built-ins in src/exercises/exercises.test.ts and fix type errors where `v.figure` is passed (Review keeps built-ins only)
- [x] T003 Add the registry to src/exercises/index.ts: `setAddedExercises(list)`, `libraryExercises()` (built-ins then added), `getExercise` falls back to added exercises; tests in src/exercises/registry.test.ts (lookup, built-in wins on clash, reset)
- [x] T004 [P] Create src/exercises/custom.ts: `ExerciseDraft`, `emptyDraft()`, `toDraft(e)`, `validateDraft(d)`, `fromDoc(id, data)`, `changedFields(before, after)`, `firstName(displayName)` (limits in data-model.md)
- [x] T005 [P] Tests for T004 in src/exercises/custom.test.ts
- [x] T006 [P] Create src/exercises/image.ts `shrinkImage(file)` and pure `fitSize(w, h, max)` tested in src/exercises/image.test.ts
- [x] T007 Add `match /customExercises/{id}` to firestore.rules per research R6
- [x] T008 Add rows 51–60 from contracts/firestore-access.md to tests/rules/firestore.rules.test.ts
- [x] T009 [P] Create src/data/repo/customExercises.ts: watch, create (`custom-<autoId>`), update (changed fields + `updatedAt`), delete; writes not awaited
- [x] T010 Create src/app/libraryContext.ts and src/app/library.tsx (`LibraryProvider`, `useLibrary()`); wrap screens in it in src/app/Shell.tsx
- [x] T011 src/screens/ExerciseVisual.tsx (figure, photo or technique placeholder; passes every `<Figure>` prop through, including `still`) used instead of `<Figure>` in Library, ExerciseDetail, PlayerScreen (done) and src/screens/PlanView.tsx, src/screens/SetView.tsx, src/screens/FreshenPanel.tsx; no pose strip or Show poses without a figure (done in detail and player)

**Checkpoint**: built-ins look and behave exactly as before; `tsc -b` and `npm test` pass.

## Phase 3: User Story 1 — Add an exercise and use it (P1) 🎯 MVP

**Independent test**: quickstart steps 1–2.

- [x] T012 [US1] Route `{ name: 'exerciseForm'; id?: string }` for `#/library/new` and `#/library/<id>/edit` in src/app/router.ts with tests; rendered in src/app/Shell.tsx
- [x] T013 [US1] Create src/screens/ExerciseForm.tsx: all fields of data-model.md, dose kind switch, steps and cues one per line, photo picker (`accept="image/*"`) with preview, Remove and the note "Everyone you share FitMe with will see this photo.", errors next to fields, Save → `add` then open the exercise
- [x] T014 [US1] Component test in src/screens/ExerciseForm.test.tsx (empty save shows errors; valid save calls `add` with the expected document)
- [x] T015 [US1] Library in src/screens/Library.tsx: "Add exercise" button, "Added" filter chip, "Added by <name>" on added cards, count uses `useLibrary().all`; search over the merged library
- [x] T015b [US1] Library test in src/screens/Library.test.tsx (Added filter shows only added exercises, with "Added by")
- [x] T016 [US1] ExerciseDetail: `useLibrary()`, "Added by <name>", no Version switch for a single version, "Loading…" while not ready
- [x] T017 [US1] Wait for the library: SetPlayer, PlanPlayer and PlayerScreen (done: loading until `ready`, exercises snapshotted on mount); src/screens/AddToSet.tsx, PlanView.tsx, SetView.tsx call `useLibrary()` and guard missing exercises instead of `!`

## Phase 4: User Story 2 — Edit or delete my own (P2)

**Independent test**: quickstart step 3.

- [x] T018 [US2] ExerciseDetail: Edit and Delete (confirm) only for the creator; after delete go to the Library
- [x] T019 [US2] ExerciseForm edit mode: fill with `toDraft`, save only `changedFields` via `update`, photo replace/remove, refuse editing someone else's exercise
- [x] T020 [US2] Progress names a missing exercise "Deleted exercise" in src/progress/stats.ts and src/screens/Progress.tsx

## Phase 5: User Story 3 — Planner picks added exercises (P3)

**Independent test**: quickstart step 4.

- [x] T021 [US3] src/planner/usePlan.ts: plan input waits for `ready` and uses `libraryExercises()`; memo depends on the library `version`
- [x] T022 [US3] Planner test in src/planner/plan.test.ts: an added gentle hip exercise can be chosen for Calm mornings; never when Not for me or straining an avoided area (50 plans, SC-005; `Date` pinned)

## Phase 6: Features merged since (009–015)

- [x] T026 Focus (013): Library focus filter and focus plans include added exercises (`focusFit` from their areas, technique and tags); test in src/exercises/focus.test.ts
- [x] T027 Try something new (012): src/sets/freshen.ts draws from `libraryExercises()`; the planner's easier-version swap keeps an added exercise's only version (FR-011); tests
- [x] T028 Player (014/015): a timed added exercise shows the ready view with its photo or placeholder; the rating question asks after a first finish like any exercise; check in the browser

## Phase 7: User Story 4 — Look it up while adding (P2)

**Independent test**: quickstart step 6.

- [x] T029 [P] [US4] Create src/exercises/similar.ts: `similarExercises(name, list, limit)` (R11), `searchLinks(name)` (R12), `startFrom(draft, exercise)`; tests in src/exercises/similar.test.ts, including SC-006 over every built-in name
- [x] T030 [US4] ExerciseForm: suggestions under the name (new exercises only) with Open and Start from this, confirmations per FR-013; Search the web / Search videos links; cases in ExerciseForm.test.tsx

## Phase 8: User Story 5 — Ask for a drawn figure (P3)

**Independent test**: quickstart step 7.

- [x] T031 [US5] `figureWanted` in custom.ts (draft, validation, `fromDoc`, `changedFields`), firestore.rules, and rules row 61; form checkbox "Ask for a drawn figure"; ExerciseDetail line "A drawn figure has been asked for"
- [x] T032 [US5] Registry (R13): `Exercise.replaces?`, `Exercise.suggestedBy?`; `replacedBy` map, `getExercise` resolves replaced ids, `setAddedExercises` drops replaced ones, `canonicalId(id)`; exercises.test.ts checks a built-in's `replaces` ids start with `custom-` and are unique; registry tests
- [x] T033 [US5] Read old ids through `canonicalId`: marks provider, phase preferences, the planner's history summary and the rating's finished-before set; test SC-007
- [x] T034 [US5] ExerciseDetail and Library card: "Suggested by <name>" for a built-in with `suggestedBy`; no Edit for a replaced added exercise
- [x] T035 [US5] scripts/figure-requests.mjs + `npm run figure-requests` (R14); `figure-requests/` in .gitignore

## Phase 9: Polish

- [x] T023 AGENTS.md: layout entries (custom.ts, image.ts, similar.ts, repo, provider, ExerciseVisual), "Adding exercises" step for replacing an added exercise (`replaces`, `suggestedBy`, `npm run figure-requests`), and the lesson that `customExercises` is the one shared collection
- [x] T024 Run lint, format check on changed files, `npm test`, `npm run test:rules`, `npm run build`
- [x] T025 Browser check at phone and tablet widths with two people (quickstart.md)

## Dependencies

- Phase 2 blocks all stories. US1 is the MVP. US2 needs T013 and T016. US3 needs only Phase 2.
- US4 needs T013. US5 needs T013 (checkbox) and T032 before T033–T034.

## Implementation strategy

Finish Phase 2 and US1 and check them; then US2, US3, the 009–015 phase, US4, US5, polish. One PR
for the feature.
