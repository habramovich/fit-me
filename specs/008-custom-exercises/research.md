# Research: Add Your Own Exercises

## R1. Where added exercises live

- **Decision**: one top-level collection, `customExercises/{id}`, with ids `custom-<autoId>`.
- **Rationale**: every invited person reads the same list (constitution 3.0.0, Principle V). A
  top-level collection is one listener and one rules block. The `custom-` prefix can never clash
  with a built-in id (kebab-case names), so marks, sets, plans and sessions keep storing a plain
  `exerciseId`, with no change to their shapes or rules.
- **Alternatives**: `users/{uid}/exercises` plus a collection-group query. Rejected: it needs a
  collection-group rules match and an index, and splits "who may read" (everyone) from the path
  (one person), which is harder to reason about.

## R2. One library for built-in and added exercises

- **Decision**: a small registry in `src/exercises/index.ts`. `setAddedExercises(list)` replaces
  the added set; `getExercise(id)` checks built-ins first, then added ones; `libraryExercises()`
  returns built-ins followed by added ones. `allExercises` stays the static built-in list (Review,
  the exercise tests). A `LibraryProvider` subscribes to the collection, calls
  `setAddedExercises`, and exposes `useLibrary()` → `{ all, ready, version }` so screens re-render
  when the list changes.
- **Rationale**: about 15 pure functions (Progress stats, set minutes, sample routine, estimates)
  call `getExercise` deep inside. Threading a lookup through all of them would change many
  signatures and tests for no behavioural gain. The registry keeps them as they are; tests set
  added exercises explicitly and reset after.
- **Alternatives**: pass a lookup to every pure function. Rejected for churn (see above).
- **Rule**: every screen that shows exercise data calls `useLibrary()`, so it re-renders when the
  list changes.

## R3. Waiting for the added exercises

- **Decision**: `ready` turns true after the first snapshot, or after an error (then built-ins
  only). The planner input (`useKeptPlan`), `SetPlayer` and `PlanLoader` wait for `ready`.
  Screens render meanwhile; an unknown id shows "Loading…" until ready, then "No longer available".
- **Rationale**: kept plans repair items whose exercise is missing ("is no longer in the library",
  `repairPlan`), and the set player skips them. Before the first snapshot every added exercise
  looks missing, so without the wait a plan or set would silently lose it. This is the existing
  lesson "the planner waits for the real profile and marks".
- **Deleted exercises in kept plans** keep today's repair behaviour: replaced by the best
  alternative with the note "is no longer in the library" (spec 006 FR-005), or removed if nothing
  fits. Sets show "No longer available" with Remove; the player skips them (existing code).

## R4. The player keeps what it started with

- **Decision**: `PlayerScreen` snapshots the exercises of its items when it mounts and reads from
  that snapshot, not from the live library.
- **Rationale**: an edit or delete by the creator mid-session must not change or crash the session
  (spec edge case). Today it calls `getExercise(id)!`, which would throw after a delete.

## R5. Photo handling

- **Decision**: `shrinkImage(file)` decodes with `createImageBitmap(file, { imageOrientation:
  'from-image' })`, draws onto a canvas whose longest side is at most 640 px, and exports
  `canvas.toDataURL('image/jpeg', q)` for q = 0.8, 0.7, 0.6, 0.5 until the string is at most
  200 000 characters. If none fits, it reports "too large" and the form offers saving without it.
- **Rationale**: re-encoding from pixels drops all EXIF data, including GPS. The data URL is stored
  in the exercise document (well under Firestore's 1 MiB document limit), so it syncs and works
  offline with no Cloud Storage and no paid plan. 640 px is enough for a phone or tablet card.
- **Alternatives**: Cloud Storage (needs the Blaze plan, Storage rules and deploy changes, and
  doesn't follow the offline cache). Rejected by the owner.
- **Cost**: each added photo (≤ 200 KB) is synced to every invited person's device. With a small
  invite list and a handful of exercises this is a few MB at most.

## R6. Rules for the shared collection

- **Decision**: read for any invited person; create only with `createdBy == request.auth.uid`;
  update and delete only when `resource.data.createdBy == request.auth.uid`, and an update may not
  change `createdBy`. Shape checks: `keys().hasOnly([...])`; `name` 1–60 characters; `technique`,
  `position`, `level`, `intensity` in their known values; `worksAreas` and `phases` non-empty
  lists; `steps` a list of 1–10; `cues` at most 5; `image` absent or a string of at most 200 000
  characters starting with `data:image/jpeg;base64,`; `schemaVersion == 1`.
- **Rationale**: the rules must refuse what FR-004/FR-005 forbid even from a modified client
  (SC-003). Deeper checks (dose target inside the range) stay on the device, where the form
  explains them; they protect quality, not access.
- **Offline**: writes queue offline. The form runs the same checks as the rules
  (`validateDraft`), so a queued write isn't refused later. Delete is creator-only in the UI too.

## R7. The creator's first name

- **Decision**: `createdByName` = first word of the Google display name at the time of adding,
  else "a FitMe member". Stored, not looked up, because one person can't read another's record.

## R8. Routes

- **Decision**: `#/library/new` (add) and `#/library/<id>/edit` (edit), parsed as
  `{ name: 'exerciseForm', id?: string }`. `new` can't clash with an id (built-in ids are names,
  added ids start with `custom-`).

## R9. Visual for exercises without a figure

- **Decision**: `ExerciseVisual` renders `<Figure>` when the version has a `figure`, an `<img>` of
  the photo (with the exercise name as alt text) when it has an `image`, and otherwise a plain
  card with the technique's label. Used everywhere a figure is drawn today (Library card, detail,
  player, plan item, set row). Review keeps `<Figure>` (built-ins only).
- **Types**: `Version.figure` becomes optional and `Version.image?: string` is added.
  `exercises.test.ts` keeps requiring a figure for every built-in.

## R10. Pace and timing of added exercises

- Pace comes from `paceOf` (technique and dose), as for built-ins. `secondsPerRep` is asked for
  repetitions (default 4) and drives time estimates. No figure animation depends on it.
