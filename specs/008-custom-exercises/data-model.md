# Data Model: Add Your Own Exercises

## Firestore: `customExercises/{id}`

Shared by every invited person; changeable only by its creator. `id` is `custom-<autoId>`.

| Field | Type | Rule |
|---|---|---|
| `schemaVersion` | number | `1` |
| `createdBy` | string | creator's uid; set on create, never changed |
| `createdByName` | string | first name at the time of adding, 1–40 characters |
| `createdAt`, `updatedAt` | timestamp | server time |
| `name` | string | 1–60 characters, trimmed |
| `technique` | string | `yoga` · `taichi` · `strength` · `mobility` · `cardio` |
| `worksAreas` | BodyArea[] | 1 or more, known values |
| `loadsAreas` | BodyArea[] | 0 or more, known values ("strained" in the form) |
| `equipment` | Equipment[] | 1 or more; `['none']` by default |
| `position` | string | `standing` · `seated` · `kneeling` · `lying` |
| `level` | string | `beginner` · `intermediate` · `advanced` |
| `intensity` | string | `gentle` · `moderate` · `vigorous` |
| `phases` | Phase[] | 1 or more of `warmup` · `main` · `cooldown` |
| `tags` | Tag[] | 0 or more of `breathing` · `balance` · `boneLoading` |
| `dose` | map | `RepsDose` or `TimeDose` (below) |
| `secondsPerRep` | number | 1–30; repetitions only (default 4) |
| `steps` | string[] | 1–10, each 1–200 characters |
| `cues` | string[] | 0–5, each 1–60 characters |
| `breathing` | string | 0–200 characters; empty shows "Breathe steadily." |
| `image` | string? | absent, or `data:image/jpeg;base64,…` of at most 200 000 characters |
| `figureWanted` | boolean? | absent or a boolean; true asks the developer for a drawn figure (US5) |

**Dose** (same shapes as built-ins, `src/exercises/types.ts`):

- reps: `{ kind: 'reps', reps, range: [min, max], sets, perSide, repsNote? }` with
  1 ≤ min ≤ reps ≤ max ≤ 100 and sets 1–5.
- time: `{ kind: 'time', seconds, range: [min, max], perSide }` with 5 ≤ min ≤ seconds ≤ max ≤ 600.

The rules check the field list, types, the creator and the enumerated values; the form also checks
the dose ranges and text lengths (`validateDraft`, see research R6).

## In the app: `Exercise` (`src/exercises/types.ts`)

Changes:

- `Version.figure?: FigureSpec` (now optional; every built-in still has one, enforced by
  `exercises.test.ts`).
- `Version.image?: string` (photo data URL).
- `Exercise.addedBy?: { uid: string; name: string }` (present only on added exercises).
- `Exercise.figureWanted?: boolean` (added exercises: a drawn figure was asked for).
- `Exercise.replaces?: string[]` and `Exercise.suggestedBy?: string` (built-ins only: the added
  exercises this one replaces, and who suggested it; research R13).

An added exercise maps to an `Exercise` with `batch: 0`, `standard` built from the document
(`dose`, `steps`, `cues`, `breathing` or the default line, `secondsPerRep`, `image`), and no
`easier` or `harder`. `fromDoc` (in `src/exercises/custom.ts`) fills safe defaults for missing or
unknown values and drops a document whose name, technique or dose can't be read.

## Draft (form state, `src/exercises/custom.ts`)

`ExerciseDraft` holds the form fields as edited (strings for numbers, steps and cues as text with
one per line). `validateDraft(draft)` returns `{ ok: true, doc }` or `{ ok: false, errors }` keyed
by field. `toDraft(exercise)` fills the edit form. `changedFields(before, after)` gives the fields
to update (whole-document saves are last-writer-wins; see AGENTS.md lessons).

## Unchanged

Marks (`users/{uid}/exerciseMarks/{exerciseId}`), sets, kept plans and sessions store
`exerciseId` and need no change; an added exercise's id works in all of them. After a built-in
replaces an added exercise, the old id stays in storage and is read through `canonicalId` (R13).
