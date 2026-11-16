# Tasks: Add Your Own Exercises

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/firestore-access.md](contracts/firestore-access.md)

**Tests**: included where the constitution requires them (domain logic, rules) plus one form and
one Library component test.

## Phase 1: Setup

- [ ] T001 Add a second invited person `friend@example.com` to `invited` in scripts/seed-emulator.mjs

## Phase 2: Foundational (blocks all stories)

- [ ] T002 In src/exercises/types.ts make `Version.figure` optional, add `Version.image?: string` (JPEG data URL) and `Exercise.addedBy?: { uid: string; name: string }`; keep the figure-required check for built-ins in src/exercises/exercises.test.ts and fix type errors where `v.figure` is passed (Review keeps built-ins only)
- [ ] T003 Add the registry to src/exercises/index.ts: `setAddedExercises(list)`, `libraryExercises()` (built-ins then added), `getExercise` falls back to added exercises; tests in src/exercises/registry.test.ts (lookup, built-in wins on clash, reset)
- [ ] T004 [P] Create src/exercises/custom.ts: `ExerciseDraft`, `emptyDraft()`, `toDraft(e)`, `validateDraft(d)` → `{ ok, doc } | { ok: false, errors }` enforcing "name 1–60 characters", known technique/position/level/intensity, "worksAreas 1 or more", "phases 1 or more", "equipment 1 or more; ['none'] by default", reps "1 ≤ min ≤ reps ≤ max ≤ 100 and sets 1–5", time "5 ≤ min ≤ seconds ≤ max ≤ 600", "secondsPerRep 1–30", "steps 1–10, each 1–200 characters", "cues 0–5, each 1–60 characters", "breathing 0–200 characters", image "at most 200 000 characters"; `fromDoc(id, data)` → `Exercise | null` with `batch: 0`, defaults and the line "Breathe steadily." when breathing is empty; `changedFields(before, after)`; `firstName(displayName)` (first word, else "a FitMe member", max 40 characters)
- [ ] T005 [P] Tests for T004 in src/exercises/custom.test.ts (each limit, round trip toDraft → validateDraft → fromDoc, changedFields, firstName)
- [ ] T006 [P] Create src/exercises/image.ts `shrinkImage(file)`: `createImageBitmap(file, { imageOrientation: 'from-image' })`, canvas longest side ≤ 640 px, `toDataURL('image/jpeg', q)` for q 0.8 → 0.5 until ≤ 200 000 characters, else `{ ok: false }`; pure `fitSize(w, h, max)` tested in src/exercises/image.test.ts
- [ ] T007 Add `match /customExercises/{id}` to firestore.rules per research R6 (read: invited; create: `createdBy == request.auth.uid`, `keys().hasOnly`, field checks, image size and prefix; update/delete: creator only, `createdBy` unchanged)
- [ ] T008 Add rows 41–50 from contracts/firestore-access.md to tests/rules/firestore.rules.test.ts
- [ ] T009 [P] Create src/data/repo/customExercises.ts: `watchCustomExercises(onData, onError)` (maps with `fromDoc`, drops nulls, sorts by name), `createCustomExercise(uid, name, doc)` → id `custom-<autoId>`, `updateCustomExercise(id, fields)` (changed fields + `updatedAt`), `deleteCustomExercise(id)`; writes not awaited, as in src/data/repo/sets.ts
- [ ] T010 Create src/app/libraryContext.ts and src/app/library.tsx: `LibraryProvider` subscribes, calls `setAddedExercises`, exposes `useLibrary()` → `{ all, ready, version, add, update, remove }` with optimistic updates; `ready` after first snapshot or error; wrap screens in it in src/app/Shell.tsx
- [ ] T011 Create src/screens/ExerciseVisual.tsx (figure, photo `<img alt={name}>`, or technique placeholder; `thumbnail` and `playing` props passed to `<Figure>`) and use it instead of `<Figure>` in src/screens/Library.tsx, src/screens/ExerciseDetail.tsx, src/player/PlayerScreen.tsx, src/screens/PlanView.tsx, src/screens/SetView.tsx; CSS in src/app/app.css

**Checkpoint**: built-ins look and behave exactly as before; `npm test` passes.

## Phase 3: User Story 1 — Add an exercise and use it (P1) 🎯 MVP

**Goal**: add from the Library, see it everywhere, add it to a set and play it.

**Independent test**: quickstart steps 1–2.

- [ ] T012 [US1] Add route `{ name: 'exerciseForm'; id?: string }` for `#/library/new` and `#/library/<id>/edit` in src/app/router.ts with tests in src/app/router.test.ts; render it in src/app/Shell.tsx
- [ ] T013 [US1] Create src/screens/ExerciseForm.tsx: all fields of data-model.md, dose kind switch, steps and cues one per line, photo picker (`accept="image/*"`) with preview, Remove and the note "Everyone you share FitMe with will see this photo.", errors next to fields, Save → `add` then open the exercise
- [ ] T014 [US1] Component test in src/screens/ExerciseForm.test.tsx (empty save shows errors; valid save calls `add` with the expected document)
- [ ] T015 [US1] Library in src/screens/Library.tsx: "Add exercise" button, "Added" filter chip, "Added by <name>" on added cards, count uses `useLibrary().all`; search over `libraryExercises()`; test in src/screens/Library.test.tsx
- [ ] T016 [US1] ExerciseDetail in src/screens/ExerciseDetail.tsx: use `useLibrary()`, show "Added by <name>", hide the Version switch when there is only the standard version, "Loading…" while not ready
- [ ] T017 [US1] Wait for the library: src/player/SetPlayer.tsx and src/player/PlanPlayer.tsx show loading until `ready`; src/player/PlayerScreen.tsx snapshots its exercises on mount (research R4); src/screens/AddToSet.tsx, PlanView.tsx, SetView.tsx call `useLibrary()` and guard missing exercises instead of `!`

**Checkpoint**: US1 works end to end with two people.

## Phase 4: User Story 2 — Edit or delete my own (P2)

**Independent test**: quickstart step 3.

- [ ] T018 [US2] ExerciseDetail: Edit (to the form) and Delete with a confirmation, only when `addedBy.uid` is the signed-in person, in src/screens/ExerciseDetail.tsx; after delete go to the Library
- [ ] T019 [US2] ExerciseForm edit mode: fill with `toDraft`, save only `changedFields` via `update`, photo replace/remove, refuse editing someone else's exercise, in src/screens/ExerciseForm.tsx
- [ ] T020 [US2] Progress names a missing exercise "Deleted exercise" in src/progress/stats.ts (`routineLabel`) and wherever recent items show names in src/screens/Progress.tsx

## Phase 5: User Story 3 — Planner picks added exercises (P3)

**Independent test**: quickstart step 4.

- [ ] T021 [US3] src/planner/usePlan.ts: plan input waits for `ready` and uses `libraryExercises()`; memo depends on the library `version`
- [ ] T022 [US3] Planner test in src/planner/plan.test.ts: an added gentle hip exercise can be chosen for Calm mornings; never when Not for me or straining an avoided area (50 plans, SC-005)

## Phase 6: Polish

- [ ] T023 AGENTS.md: layout entries (custom.ts, image.ts, repo, provider, ExerciseVisual) and the lesson that `customExercises` is the one shared collection
- [ ] T024 Run lint, format check on changed files, `npm test`, `npm run test:rules`, `npm run build`
- [ ] T025 Browser check at phone and tablet widths with two people (quickstart.md)

## Dependencies

- Phase 2 blocks all stories. T003 before T010; T004 before T009, T013; T007 before T008.
- US1 (Phase 3) is the MVP. US2 needs T013 (form) and T016. US3 needs only Phase 2.

## Parallel examples

- Phase 2: T004/T005, T006 and T009 touch different files.
- After Phase 2: US3 (T021–T022) can proceed alongside US1.

## Implementation strategy

Phase 1–2, then US1 and check it; then US2, US3, polish. One PR for the feature.
