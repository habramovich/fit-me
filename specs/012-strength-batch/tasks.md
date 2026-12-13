---
description: "Tasks for strength batch 8 (012)"
---

# Tasks: Strength batch 8

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/exercise-content.md](contracts/exercise-content.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic. Exercise
files are validated by `src/exercises/exercises.test.ts` (no new test needed per file).

**Organization**: One phase per user story. US1 and US3 are independent of each other; US2 adds
types that US1's exercises don't use. US3 is tiny, so do it straight after US1: until it's in,
a beginner would be given the full push-up.

## Format: `[ID] [P?] [Story] Description`

## Rules that apply to every exercise file

Read [AGENTS.md](../../AGENTS.md) "Adding exercises" first, then copy the nearest existing file:
`wall-sit.ts` (side view, wall, hold), `wall-push-up.ts` (reps, three versions), `dead-bug.ts`
or `superman.ts` (lying), `bird-dog.ts` (kneeling), `sit-to-stand.ts` (chair), `hip-circles.ts`
(ring).

- Figure box 250 × 180, mat top y = 152; limb lengths roughly thigh 42, shin 42, upper arm 30,
  forearm 28. Side view: head left by default, `N` near side, `F` far side.
- Every transition has a label and 1–2 arrows (a ring may replace arrows); repeated side-view moves
  have `breath` per transition; a hold uses `holdAt` only when it is not key pose 1; reps need
  `secondsPerRep`; doses have the target inside `range` (reps 1–50, sets 1–5, seconds 5–300);
  2–6 steps and 2–3 cues per version; name at most 40 characters.
- `worksAreas` lists the primary area first. `batch: 8`.
- Put the exercise in `src/exercises/data/<id>.ts`, and export a camelCase const.
- Do not register it in `index.ts` yet: each story has one registration task. Append to the **end**
  of `allExercises`: the planner draws its seeded jitter per exercise in list order, so adding at
  the end keeps existing plans unchanged.

---

## Phase 1: Setup

No setup: no new dependency or config. The branch `012-strength-batch` exists.

## Phase 2: Foundational

No shared prerequisite: US1 needs nothing the others add.

---

## Phase 3: User Story 1 - Floor strength for core, chest and arms (P1) 🎯 MVP

**Goal**: Five equipment-light exercises fill the core, chest, arm and wrist gaps.

**Independent Test**: Library search finds each of the five, each opens and plays with Try it, and
a Strength keeper plan can contain them. Quickstart steps 1, 2 and 6.

- [X] T001 [P] [US1] Create `src/exercises/data/push-up.ts`: id `push-up`, name "Push-up", strength, level `intermediate`, worksAreas `['chest','arms','shoulders','core']`, loadsAreas `['wrists','shoulders']`, equipment `['mat']`, position `lying`, intensity `moderate`, phases `['main']`, tags `['boneLoading']`. Side view facing left, hands under shoulders on the mat, body in one line; two keyframes: arms straight → chest lowered to a fist from the mat. Labels "Lower the chest" / "Push the floor away"; breath in on lowering, out on pushing. Standard: from the toes, reps 6 `[4,10]`, sets 2, `secondsPerRep` 4. Easier: on the knees (knees on the mat, hips in line), reps 8 `[6,12]`, sets 2. Harder: from the toes, lower over 3 seconds, reps 6 `[4,8]`, sets 2, `secondsPerRep` 6. Steps cover hand and body position, elbows about 45° from the body, and stopping if wrists or shoulders hurt.
- [X] T002 [P] [US1] Create `src/exercises/data/plank.ts`: id `plank`, name "Plank", strength, level `beginner`, worksAreas `['core','shoulders','glutes']`, loadsAreas `['wrists','shoulders']`, equipment `['mat']`, position `lying`, intensity `moderate`, phases `['main']`, tags `[]`. Side view, on the forearms, body in one line (hold; first keyframe the lowered start, second the held plank; `holdAt` 1 as default). Standard: time 30 `[20,45]`, not per side. Easier: knees down, time 20 `[15,30]`. Harder: alternate lifting a foot a few centimetres, time 40 `[30,60]` (figure: two keyframes with one foot lifted). Breathing: steady, never held.
- [X] T003 [P] [US1] Create `src/exercises/data/side-plank.ts`: id `side-plank`, name "Side plank", strength, level `beginner`, worksAreas `['core','hips','shoulders']`, loadsAreas `['shoulders','wrists']`, equipment `['mat']`, position `lying`, intensity `moderate`, phases `['main']`, tags `['balance']`. Front view (the body is a diagonal line from the elbow to the feet); two keyframes: lying on the side, hips lifted. Standard: time 20 `[15,30]`, `perSide: true`. Easier: from the knees (lower leg bent), time 15 `[10,25]`, per side. Steps: elbow under shoulder, hips lifted so the body is one line, hold and switch sides.
- [X] T004 [P] [US1] Create `src/exercises/data/wrist-warm-up.ts`: id `wrist-warm-up`, name "Wrist warm-up", technique `mobility`, level `beginner`, worksAreas `['wrists','arms']`, loadsAreas `['wrists']`, equipment `['mat']`, position `kneeling`, intensity `gentle`, phases `['warmup']`, tags `[]`. Side view on hands and knees: rock the hips back toward the heels, then forward until the shoulders pass over the hands, palms flat (two keyframes; labels "Rock back" / "Rock forward over the hands"; breath per transition). Standard: reps 10 `[8,15]`, sets 1, `secondsPerRep` 4. Easier: standing, hands on a table or counter, leaning in and out; override the version's `position: 'standing'` and `equipment: ['none']`; reps 8 `[6,12]`.
- [X] T005 [P] [US1] Create `src/exercises/data/chair-dip.ts`: id `chair-dip`, name "Chair dip", strength, level `beginner`, worksAreas `['arms','chest','shoulders']`, loadsAreas `['shoulders','wrists']`, equipment `['chair']`, position `seated`, intensity `moderate`, phases `['main']`, tags `[]`. Side view with `props.chair` (use `SIDE_CHAIR` from `src/exercises/build.ts` for the figure's position), figure faces left with the back to the chair, hands on the seat edge behind, hips off the seat; two keyframes: arms straight → elbows bent to about 90°. Standard: reps 6 `[5,10]`, sets 2, `secondsPerRep` 4. Easier: knees bent with feet close and a small range, reps 6 `[4,8]`. Steps include "Keep your back close to the chair" and "Stop if your shoulders pinch."
- [X] T006 [US1] In `src/exercises/index.ts`, import the five and append them after `standingTorsoTwist` in `allExercises` under a `// Batch 8 (012)` comment (depends on T001–T005).
- [X] T007 [US1] In `src/exercises/exercises.test.ts`, add `'wrist-warm-up'` to the sorted Mobility list in the "keeps the moving exercises in Mobility" test (depends on T006).
- [X] T008 [US1] Render and look at the five figures, both styles: `FIGURES=push-up,plank,side-plank,wrist-warm-up,chair-dip npm run render:figures`, then again with `STYLE=doodle`. Open every PNG in `figure-renders/`; fix limb lengths, arrows, hands or feet through the mat, and set `nose` where a doodle face looks the wrong way. Run `npm test` and fix failures (depends on T006).

**Checkpoint**: Quickstart steps 1, 2 and 6 for these five.

---

## Phase 4: User Story 2 - Kettlebell exercises (P1)

**Goal**: A Kettlebell equipment choice, a kettlebell drawn in the figure's hands, and seven
kettlebell exercises that appear only for people who have one.

**Independent Test**: Quickstart steps 2–4 and 7: none without the equipment, some with it, the
row needs a chair too, and a saved set keeps working.

- [X] T009 [US2] In `src/exercises/types.ts`: add `'kettlebell'` to `Equipment`; add `bell?: { hand: 'N' | 'F' | 'both'; hang: 'down' | 'arm' }` to `Props` with a doc comment (see [data-model.md](data-model.md)).
- [X] T010 [P] [US2] Add the label `kettlebell: 'Kettlebell'` to `EQUIPMENT_LABEL` in `src/profile/types.ts` and to the local label map in `src/screens/ExerciseDetail.tsx` (both are `Record`s, so the compiler flags a miss). Leave `DEFAULTS` equipment as mat, chair, wall (depends on T009).
- [X] T011 [P] [US2] Add `'kettlebell'` to the hand-written `EQUIPMENT` list in `src/screens/profileSections.tsx` (the compiler does not check it); add a test to `src/screens/Profile.test.tsx` that the Equipment section offers "Kettlebell", unticked for a default profile, and that ticking it saves it (depends on T009).
- [X] T012 [P] [US2] In `src/figure/geometry.ts`, add pure `bellAt(pose, bell): { handle: Point; body: Point }`: `hand` N, F or the midpoint of both wrists gives the handle; `down` puts the body 13 units straight below the handle; `arm` puts it 13 units along the elbow → wrist direction (for `both`, from the midpoint of the elbows). Add cases to `src/figure/geometry.test.ts` (depends on T009).
- [X] T013 [US2] In `src/figure/Figure.tsx` and `Figure.css`, draw the bell when `spec.props?.bell` is set: a round body (radius about 8) with a handle arc, anchored from `bellAt(pose, bell)` of the interpolated pose so it follows the hands. The F hand's bell is drawn before the body, N and both after it; outline only in Doodle; new `--figure-bell` colour for both styles and dark mode. It must show in thumbnails and in the pose strip (`frame`). Add a test to `src/figure/Figure.test.tsx`: a figure with `bell` renders the bell element, one without does not (depends on T009, T012).
- [X] T014 [P] [US2] Create `src/exercises/data/kettlebell-deadlift.ts`: id `kettlebell-deadlift`, name "Kettlebell deadlift", strength, level `beginner`, worksAreas `['glutes','hamstrings','lowerBack','core']`, loadsAreas `['lowerBack']`, equipment `['kettlebell']`, position `standing`, intensity `moderate`, phases `['main']`, tags `['boneLoading']`. Side view, `props.bell = { hand: 'both', hang: 'down' }`; two keyframes: standing with the bell at the thighs → hinged at the hips with a flat back and the bell near the shins. Standard: reps 8 `[6,12]`, sets 2, `secondsPerRep` 4. Easier: bell raised on a sturdy step or a pair of books so the range is shorter, reps 8 `[6,10]`. Steps: "Choose a weight you can lift with good form", push the hips back, flat back, drive the hips forward to stand.
- [X] T015 [P] [US2] Create `src/exercises/data/goblet-squat.ts`: id `goblet-squat`, name "Goblet squat", strength, beginner, worksAreas `['quads','glutes','core']`, loadsAreas `['knees']`, equipment `['kettlebell']`, standing, `moderate`, phases `['main']`, tags `['boneLoading']`. Side view, bell held at the chest (`hand: 'both'`, `hang: 'down'`); two keyframes: standing → squatting to thighs near parallel. Standard: reps 8 `[6,12]`, sets 2. Easier: squat down to a chair and stand again, override `equipment: ['kettlebell','chair']` and add `props.chair`, reps 8 `[6,10]`. Steps include the weight line and knees over toes.
- [X] T016 [P] [US2] Create `src/exercises/data/kettlebell-row.ts`: id `kettlebell-row`, name "Kettlebell row", strength, beginner, worksAreas `['upperBack','arms','shoulders']`, loadsAreas `['lowerBack','shoulders']`, equipment `['kettlebell','chair']`, standing, `moderate`, phases `['main']`, tags `[]`. Side view, one hand on the chair seat (`props.chair`), hinged forward with a flat back, the bell in the near hand (`hand: 'N'`, `hang: 'down'`); two keyframes: arm hanging → elbow pulled back so the bell is at the hip. `perSide: true`. Standard: reps 8 `[6,12]`, sets 2. Easier: a lighter bell and a shorter pull, reps 8 `[6,10]`.
- [X] T017 [P] [US2] Create `src/exercises/data/kettlebell-halo.ts`: id `kettlebell-halo`, name "Kettlebell halo", technique `mobility`, beginner, worksAreas `['shoulders','upperBack','arms']`, loadsAreas `['shoulders']`, equipment `['kettlebell']`, standing, `gentle`, phases `['warmup','main']`, tags `[]`. Front view, both hands holding the bell by the horns at chest height, bell upside down (`hand: 'both'`, `hang: 'arm'`); keyframes move the bell round the head (left, front, right) with a `ring` around the head instead of arrows if that reads better, and `breath` per transition. Standard: reps 6 `[4,10]`, sets 1, `repsNote: 'each direction'`. Easier: a smaller circle and fewer reps, reps 4 `[3,6]`.
- [X] T018 [P] [US2] Create `src/exercises/data/kettlebell-press.ts`: id `kettlebell-press`, name "Kettlebell press", strength, beginner, worksAreas `['shoulders','arms','upperBack','core']`, loadsAreas `['shoulders']`, equipment `['kettlebell']`, standing, `moderate`, phases `['main']`, tags `[]`. Side view, near hand holds the bell at the shoulder (`hand: 'N'`, `hang: 'arm'`); two keyframes: bell at the shoulder → arm straight overhead. `perSide: true`. Standard: reps 6 `[5,10]`, sets 2. Easier: seated on a chair, override `position: 'seated'`, `equipment: ['kettlebell','chair']` and `props.chair`, reps 6 `[4,8]`. Steps: ribs down, don't lean back, stop if the shoulder pinches.
- [X] T019 [P] [US2] Create `src/exercises/data/kettlebell-curl.ts`: id `kettlebell-curl`, name "Kettlebell curl", strength, beginner, worksAreas `['arms']`, loadsAreas `[]`, equipment `['kettlebell']`, standing, `gentle`, phases `['main']`, tags `[]`. Side view, two hands on the horns (`hand: 'both'`, `hang: 'down'`); two keyframes: arms straight → elbows bent, bell at the chest. Standard: reps 10 `[8,12]`, sets 2. Easier: a lighter bell and fewer reps, reps 8 `[6,10]`.
- [X] T020 [P] [US2] Create `src/exercises/data/kettlebell-swing.ts`: id `kettlebell-swing`, name "Kettlebell swing", strength, level `intermediate`, worksAreas `['glutes','hamstrings','core','heart']`, loadsAreas `['lowerBack','shoulders']`, equipment `['kettlebell']`, standing, intensity `moderate`, phases `['main']`, tags `[]`, `pace: 'flowing'`. Side view, two hands (`hand: 'both'`, `hang: 'down'`); three keyframes: hinged with the bell between the legs → hips driven forward and the bell at chest height → back to hinged; breath per transition. Standard: reps 10 `[8,15]`, sets 2, `secondsPerRep` 3. Easier: small hikes (the bell only to waist height), reps 10 `[8,12]`. Steps: the hips do the work, arms are loose, never lift with the back, "Choose a weight you can swing with good form."
- [X] T021 [US2] In `src/exercises/index.ts`, import the seven and append them after the Batch 8 bodyweight group (depends on T014–T020).
- [X] T022 [US2] In `src/exercises/exercises.test.ts`, add `'kettlebell-halo'` to the Mobility list. Add a library test that every exercise listing `kettlebell` in any version's equipment has `kettlebell` in **every** version's equipment (exercise-level or version override) (depends on T021).
- [X] T023 [US2] In `src/planner/plan.test.ts`: add `'kettlebell'` to the property-test equipment list at the existing `some([...])` call; add cases that (a) over many seeds a default profile (mat, chair, wall) gets no exercise with a kettlebell version, (b) a profile with kettlebell gets at least one kettlebell exercise within 200 Strength keeper plans (record the share; SC-002 targets 20%), (c) a profile with kettlebell but no chair never gets Kettlebell row, and Goblet squat and Kettlebell press use their standard versions, (d) Calm morning never includes one (depends on T021).
- [X] T024 [US2] Render and look at the seven figures, both styles: `FIGURES=kettlebell-deadlift,goblet-squat,kettlebell-row,kettlebell-halo,kettlebell-press,kettlebell-curl,kettlebell-swing`, then `STYLE=doodle`. In every pose the bell is in the hand or hands and doesn't float, cross the mat, or leave the box. Adjust coordinates or `hang`; if the swing's bell hanging at the top reads badly, record what you saw so the owner can decide (depends on T013, T021).

**Checkpoint**: Quickstart steps 2–4 and 7.

---

## Phase 5: User Story 3 - Plans respect an exercise's level (P2)

**Goal**: A beginner gets the easier version of an above-level exercise.

**Independent Test**: Quickstart step 5.

- [X] T025 [US3] In `src/planner/plan.test.ts`, write the failing tests first: (a) a beginner plan item for Push-up and for Kettlebell swing uses `easier`, an intermediate profile gets `standard`, advanced gets `harder` for Push-up; (b) an above-level exercise with no easier version (built in the test) still returns `standard`; (c) a go-easy area still wins; (d) for the existing 73 exercises, `chooseVersion` results for beginner, intermediate and advanced profiles are unchanged (all are beginner level), checked by comparing against a copy of the old ordering in the test.
- [X] T026 [US3] In `src/planner/plan.ts` `chooseVersion`: add `LEVEL_RANK = { beginner: 0, intermediate: 1, advanced: 2 }`; after the go-easy check and before the advanced check, set `preferred = ['easier', 'standard']` when `LEVEL_RANK[e.level] > LEVEL_RANK[profile.level]`. Update the function's doc comment. Make T025 pass.

**Checkpoint**: Quickstart step 5.

---

## Phase 6: Polish & cross-cutting

- [X] T027 [P] Update `AGENTS.md`: in "Adding exercises", add that `props.bell` draws a kettlebell (point to [contracts/exercise-content.md](contracts/exercise-content.md)), that `worksAreas` lists the primary area first, and that `Exercise.level` now selects the easier version for a lower-level profile; in "Layout", nothing else changes.
- [X] T028 [P] Update the equipment lists in `specs/002-exercise-library-player/data-model.md` (line about `Equipment`) and `specs/003-profile-planner/data-model.md`, and `specs/002-exercise-library-player/spec.md` where it lists equipment, to include `kettlebell`.
- [X] T029 [P] Search for tests or text that count the library (`grep -rn "73\b" src specs README.md`) and update to 85; add one test in `src/exercises/exercises.test.ts` that `allExercises` has 85 entries and that exactly the twelve new ids have `batch: 8`.
- [X] T030 Run from PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` (format only the files you changed: `npm.cmd run format -- <files>`), `npm.cmd run build`. Fix everything; do not skip a failing test.
- [X] T031 Walk through [quickstart.md](quickstart.md) section 3 in a real browser at phone (390 × 844) and tablet (820 × 1180) widths with the emulators, using CDP sign-in as in earlier features; record anything that fails.
- [X] T032 Report to the owner what was built, the render PNGs to review (`figure-renders/`), the kettlebell share from T023, and anything that looked off in T008 or T024. Ask before deploying a preview channel (`npx firebase hosting:channel:deploy batch-8 --expires 7d --project fit-me-today`): it publishes a public URL. Do not merge until the owner has approved every figure (FR-011, SC-006).

---

## Dependencies & Execution Order

- US1 (T001–T008) has no dependency; T006 waits for T001–T005, T007 and T008 wait for T006.
- US2 starts at T009; T010–T012 follow T009 in parallel; T013 needs T009 and T012; T014–T020 can be
  written any time but their registration (T021) needs all seven; T022–T024 follow T021.
  The exercise files in US2 compile only after T009 (they use `'kettlebell'` and `props.bell`).
- US3 (T025–T026) is independent of US1 and US2 in code. Its tests use Push-up (T001) and Kettlebell
  swing (T020), so run it after both are registered, or build the test fixtures inline.
- Polish needs everything.

### Parallel opportunities

- T001–T005 together (five files). T010, T011, T012 together after T009. T014–T020 together
  (seven files). T027–T029 together.

## Implementation Strategy

1. MVP: US1 (T001–T008). Push-up, plank, side plank, wrist warm-up and chair dip work in the app
   with no new equipment.
2. Then US3 (T025–T026) so Push-up is right for beginners.
3. Then US2 (T009–T024): kettlebell equipment, drawing, and the seven exercises.
4. Polish, then the owner's figure review before merge.
