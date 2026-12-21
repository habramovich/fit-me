# Implementation Plan: Add Your Own Exercises

**Branch**: `008-custom-exercises` | **Date**: 2026-11-16 | **Spec**: [spec.md](spec.md)

## Summary

Invited people add exercises in the app. They live in one shared Firestore collection,
`customExercises`, readable by every invited person and changeable only by the creator (rules).
A small registry in `src/exercises/index.ts` merges them with the built-in library, so the
Library, detail page, sets, player, Progress and planner use them through the existing
`getExercise`. A `LibraryProvider` keeps the registry in step with Firestore and tells screens
when it has loaded; the planner and players wait for it. Added exercises have no figure: an
optional photo, shrunk and stripped of metadata on the device, is stored in the document and
shown wherever a figure would be.

Update 2026-12-20: the form suggests similar library exercises while the name is typed (open one,
or start from it) and links to web and video searches (R11, R12). A person can ask for a drawn
figure; the developer lists requests with a script and adds a built-in that `replaces` the added
exercise, which the registry resolves everywhere (R13, R14). Rebased onto 009–015: added
exercises also work with focuses, Try something new, the ready view and the rating question.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: Firestore `customExercises/{id}` (shared, offline cache); photo as a JPEG data URL in
the document; no Cloud Storage

**Testing**: Vitest + React Testing Library; rules tests with `@firebase/rules-unit-testing`

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: adding an exercise with a photo in under 3 minutes (SC-001); a new exercise
reaches other devices within seconds (SC-002); shrinking a 12 MP photo takes under 2 s on a phone

**Constraints**: offline-capable; photo ≤ 200 KB, no EXIF; rules refuse every forbidden write

**Scale/Scope**: a handful of invited people, tens of added exercises; 56 built-ins unchanged

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md + checklist; constitution amended to 3.0.0 first. |
| II. Smallest Useful Slice | Pass | US1 (add and use) ships alone; US2 (edit/delete) and US3 (planner) are additive. |
| III. Simplicity / YAGNI | Pass | No dependency, no server, no Storage. One collection, one provider, one form. Search is two links; similarity is a word scan; figures are drawn with the existing tools. |
| IV. Test What Matters | Pass | Validation, mapping, image sizing, registry (incl. replacement), similarity and planner are unit-tested; rules rows 51–61; form and Library tests. |
| V. Private & Synced | Pass | Uses the one shared exception the 3.0.0 amendment defines; personal data unchanged; `schemaVersion: 1`; photo warning shown. |

Re-checked after design: passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for each decision and [data-model.md](data-model.md) for shapes.

- **Types** (`src/exercises/types.ts`): `Version.figure?`, `Version.image?`, `Exercise.addedBy?`.
- **Registry** (`src/exercises/index.ts`): `setAddedExercises`, `libraryExercises`, `getExercise`
  falls back to added exercises (R2).
- **Model** (`src/exercises/custom.ts`, new, pure): `ExerciseDraft`, `emptyDraft`, `toDraft`,
  `validateDraft`, `fromDoc`, `changedFields`, `firstName`.
- **Photo** (`src/exercises/image.ts`, new): `shrinkImage(file)` (R5).
- **Repo** (`src/data/repo/customExercises.ts`, new): `watchCustomExercises`,
  `createCustomExercise` (returns the new id), `updateCustomExercise(id, fields)`,
  `deleteCustomExercise(id)`. Writes are not awaited (offline queue), as in `sets.ts`.
- **Provider** (`src/app/library.tsx`, `libraryContext.ts`, new): `LibraryProvider` in `Shell`,
  `useLibrary()` → `{ all, ready, version, add, update, remove }` (R2, R3).
- **Waiting** (R3): `useKeptPlan` includes `ready` in its input condition and passes
  `libraryExercises()`; `SetPlayer` and `PlanLoader` show "Loading…" until ready.
- **Player** (R4): `PlayerScreen` snapshots its exercises on mount.
- **Visual** (R9): `src/screens/ExerciseVisual.tsx` (figure, photo or placeholder), used in
  Library, ExerciseDetail, PlayerScreen, PlanView, SetView.
- **Screens**:
  - Library: "Add exercise" button, "Added" filter chip, "Added by <name>" on cards, count of all.
  - `src/screens/ExerciseForm.tsx` (new): add and edit; photo picker with preview, Remove and the
    note "Everyone you share FitMe with will see this photo."; errors next to fields; Save.
  - ExerciseDetail: "Added by <name>"; for the creator, Edit and Delete (confirm). No Version
    switch for added exercises (single version).
  - Progress: `routineLabel` and recent lists name a missing exercise "Deleted exercise".
- **Router**: `{ name: 'exerciseForm'; id?: string }` for `#/library/new` and
  `#/library/<id>/edit` (R8).
- **Rules** (`firestore.rules`): `match /customExercises/{id}` (R6, plus `figureWanted`) + tests
  rows 51–61
  ([contracts/firestore-access.md](contracts/firestore-access.md)).
- **Similar and search** (R11, R12): `src/exercises/similar.ts` (new, pure): `similarExercises`,
  `searchLinks`, `startFrom(draft, exercise)` (copies all but name and photo); shown in the form.
- **Replacement** (R13): `replaces`, `suggestedBy` on built-ins; registry `replacedBy`,
  `canonicalId`; marks provider, phase preferences, planner history and the rating's
  finished-before set read ids through `canonicalId`; ExerciseDetail shows "Suggested by" and
  "A drawn figure has been asked for".
- **Requests** (R14): `scripts/figure-requests.mjs` + `npm run figure-requests`; `figure-requests/`
  in `.gitignore`; AGENTS.md "Adding exercises" step for replacing an added exercise.
- **Seed**: add a second invited person (`friend@example.com`) for the two-person check.
- **Docs**: AGENTS.md layout (`custom.ts`, `image.ts`, repo, provider) and a lesson: the one
  shared collection is `customExercises`; anything else stays under `users/{uid}`.

## Project Structure

### Documentation (this feature)

```text
specs/008-custom-exercises/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/firestore-access.md
├── checklists/requirements.md
└── tasks.md            # /speckit-tasks
```

### Source Code

```text
src/
├── exercises/
│   ├── types.ts              # figure optional, image, addedBy
│   ├── index.ts              # registry
│   ├── index.test.ts         # registry tests (new or extended)
│   ├── custom.ts / .test.ts  # new: draft, validation, mapping
│   └── image.ts / .test.ts   # new: shrinkImage
├── data/repo/customExercises.ts   # new
├── app/
│   ├── library.tsx, libraryContext.ts   # new
│   ├── router.ts (+ test)    # exerciseForm route
│   └── Shell.tsx             # provider + route
├── planner/usePlan.ts        # wait for ready, merged library
├── player/PlayerScreen.tsx, SetPlayer.tsx, PlanPlayer.tsx
├── progress/stats.ts         # "Deleted exercise"
└── screens/
    ├── ExerciseVisual.tsx    # new
    ├── ExerciseForm.tsx (+ test)   # new
    ├── Library.tsx (+ test), ExerciseDetail.tsx, PlanView.tsx, SetView.tsx, AddToSet.tsx
firestore.rules, tests/rules/firestore.rules.test.ts
scripts/seed-emulator.mjs, AGENTS.md
```

**Structure Decision**: existing single-project layout; new modules sit beside their peers.
