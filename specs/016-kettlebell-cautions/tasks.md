---
description: "Tasks for kettlebell batch 9, Take care notes, strap and blocks (016)"
---

# Tasks: Kettlebell batch 9, Take care notes, strap and blocks

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/take-care.md](contracts/take-care.md),
[contracts/exercise-content.md](contracts/exercise-content.md), [quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic. Exercise
files are validated by `src/exercises/exercises.test.ts` (no new test per file).

**Organization**: One phase per user story. US1 (notes) comes first: the new exercises need the
`caution` field. US3 and US4 are independent of US2 and of each other.

## Format: `[ID] [P?] [Story] Description`

## Rules that apply to every exercise file

Read [AGENTS.md](../../AGENTS.md) "Adding exercises" and
[012's contract](../012-strength-batch/contracts/exercise-content.md) first, then copy the nearest
existing file: `kettlebell-deadlift.ts` (side, hinge, `both` down), `kettlebell-press.ts` (`N` arm),
`goblet-squat.ts` (goblet hold), `kettlebell-row.ts` (chair + bell), `kettlebell-halo.ts` (front,
`both` arm), `split-squat.ts` (lunge), `dead-bug.ts` (lying), `march-in-place.ts` (marching),
`hip-circles.ts` (ring), `single-leg-balance.ts` (balance near a wall).

- Figure box 250 × 180, mat top y = 152; limb lengths roughly thigh 42, shin 42, upper arm 30,
  forearm 28. Side view: head left by default, `N` near side, `F` far side. Front view: `N` = the
  figure's right, drawn on the viewer's left.
- Every transition has a label and 1–2 arrows (a ring may replace arrows); repeated side-view moves
  have `breath` per transition; reps need `secondsPerRep`; doses have the target inside `range`
  (reps 1–50, sets 1–5, seconds 5–300); 2–6 steps and 2–3 cues per version; name ≤ 40 characters.
- `worksAreas` lists the primary area first. Every version needs `kettlebell` and draws `bell`.
- `caution`: "1–2 sentences, 20–180 characters", written to
  [contracts/take-care.md](contracts/take-care.md): when to skip or stop → one thing to watch →
  optionally how to make it easier. No safety wording in steps or cues (`/\b(pain|painful|pinch|pinches|stop if)\b/i`).
- New files: `batch: 9`, exported camelCase const, not registered until the story's registration task.

---

## Phase 1: Setup

No setup: no new dependency or config. Branch `016-kettlebell-cautions` exists.

## Phase 2: Foundational

No shared prerequisite beyond US1's type change, which is the MVP itself.

---

## Phase 3: User Story 1 - Every exercise says when to take care (P1) 🎯 MVP

**Goal**: A Take care note on all 87 existing exercises, on the exercise page, in the player's How
to, and in How to opened by itself the first time an exercise is done.

**Independent Test**: Quickstart "In the app" steps 1–4; `npm test` passes with the caution rules.

### Types and rules

- [X] T001 [US1] In `src/exercises/types.ts` add `caution: string` to `Exercise` ("required, 1–2 sentences, 20–180 characters"; doc comment points to `specs/016-kettlebell-cautions/contracts/take-care.md`) and `caution?: string` to `Version` ("replaces the exercise's note for this version"). In `src/exercises/index.ts` add `export function cautionOf(exercise: Exercise, version: Version): string` returning `version.caution ?? exercise.caution`, next to `equipmentOf`.
- [X] T002 [US1] In `src/exercises/exercises.test.ts` add a `describe('take care (016)')`: every exercise has `caution` of 20–180 characters with at most two sentences (count `. ` / `.` endings); every version `caution`, when present, meets the same rule; no step or cue of any version matches `/\b(pain|painful|pinch|pinches|stop if)\b/i`; `cautionOf` returns the version note when set, else the exercise's.

### Notes for the existing exercises (each task edits different files)

Write each note to the contract; name the body part at risk using the exercise's `loadsAreas`; keep
steps and cues otherwise untouched except in T003.

- [X] T003 [P] [US1] Move safety text out of steps and cues into `caution` in `src/exercises/data/chair-dip.ts` ("Stop if your shoulders pinch"), `shoulder-rotations.ts` ("pain-free … pinches"; cue "Pain-free range only" → e.g. "Easy range"), `wall-angels.ts` ("small and pain-free"; cue "Pain-free" → e.g. "Slow and smooth"), `wrist-warm-up.ts` ("never painful"; cues "Stay pain-free" → e.g. "Easy pressure"). Each file gets its exercise `caution`.
- [X] T004 [P] [US1] Batch 1 notes in `src/exercises/data/`: `pelvic-tilts.ts`, `cat-cow.ts`, `hip-circles.ts`, `dead-bug.ts`, `bird-dog.ts`, `glute-bridge.ts`, `figure-four.ts` (shoulder-rotations is in T003).
- [X] T005 [P] [US1] Batch 2 notes: `calf-raises.ts`, `chest-opener.ts`, `childs-pose.ts`, `chin-tucks.ts`, `low-lunge.ts`, `seated-side-bend.ts`, `sit-to-stand.ts`, `sunrise-breath.ts`, `tai-chi-commencement.ts`, `tree-pose.ts`, `wall-push-up.ts`, `wave-hands-like-clouds.ts` (wall-angels is in T003).
- [X] T006 [P] [US1] Batch 3 notes: `march-in-place.ts`, `step-jacks.ts`, `shadow-boxing.ts`, `step-touch.ts`, `cross-body-knee-lifts.ts`, `heel-flicks.ts`, `parting-wild-horses-mane.ts`, `brush-knee-and-push.ts`, `golden-rooster.ts`, `repulse-monkey.ts`.
- [X] T007 [P] [US1] Batch 4 notes: `downward-dog.ts`, `warrior-two.ts`, `supine-twist.ts`, `sphinx.ts`, `puppy-pose.ts`, `split-squat.ts`, `wall-sit.ts`, `side-lying-leg-lifts.ts`, `clamshells.ts`, `prone-w-raises.ts`.
- [X] T008 [P] [US1] Batch 5 notes (Shibashi): `broadening-the-chest.ts`, `dancing-with-rainbows.ts`, `circling-arms.ts`, `twist-and-swing-arms.ts`, `rowing-the-boat.ts`, `holding-a-ball.ts`, `carrying-the-moon.ts`, `twist-and-push-palms.ts`, `scooping-from-the-sea.ts`, `playing-with-waves.ts`, `spreading-the-wings.ts`, `tai-chi-punching.ts`, `flying-wild-goose.ts`, `spinning-wheels.ts`, `bouncing-the-ball.ts`.
- [X] T009 [P] [US1] Batch 6 notes: `neck-side-stretch.ts`, `shoulder-rolls.ts`, `standing-side-stretch.ts`, `seated-spinal-twist.ts`, `knee-to-chest.ts`, `standing-thigh-stretch.ts`, `hamstring-stretch.ts`, `calf-stretch.ts`, `ankle-circles.ts`, `single-leg-balance.ts`, `forward-fold.ts`, `cross-body-shoulder-stretch.ts`, `upper-back-hug.ts`, `butterfly.ts`, `side-lunge-stretch.ts`, `windshield-wipers.ts`, `low-lunge-hamstring.ts`.
- [X] T010 [P] [US1] Batches 7–8 notes: `superman.ts`, `standing-torso-twist.ts`, `push-up.ts`, `plank.ts`, `side-plank.ts`, `kettlebell-deadlift.ts`, `goblet-squat.ts`, `kettlebell-row.ts`, `kettlebell-halo.ts`, `kettlebell-press.ts`, `kettlebell-curl.ts`, `kettlebell-swing.ts` (wrist-warm-up and chair-dip are in T003). Swing: "learn the deadlift first; stop if the lower back, not the hips, does the work".

### Showing the note

- [X] T011 [US1] In `src/player/machine.ts`: add `askAll: boolean` to `PlayerState` and a third parameter `askAll = false` to `initPlayer`; export pure `isFirstTime(s)` (true when `known === null`, or the current exercise is neither in `known` nor done earlier in this session: the existing check in `asksRating`); make `asksRating(s)` return `s.askAll || isFirstTime(s)`. Update the doc comment on `known` ("exercises finished in earlier sessions; null until read").
- [X] T012 [US1] In `src/player/machine.test.ts`: `isFirstTime` with `known` null, with the id in `known`, with the id done earlier in the session, and new; `asksRating` is true for every exercise with `askAll`, and matches `isFirstTime` without it. Existing 014 rating tests keep passing (adjust only how they set "ask all").
- [X] T013 [US1] In `src/player/usePlayer.ts`: always read `doneExercises` (not only when `askRating !== 'all'`); pass `askAll = askRating === 'all'` into `initPlayer`. When there is no `uid`, keep `known` null.
- [X] T014 [US1] In `src/player/PlayerScreen.tsx`: `HowTo` gains props `caution: string` and `defaultOpen: boolean` (`useState(defaultOpen)`); the panel shows a "Take care" note first (`<p className="take-care">` with a small label), then the range and cues. Pass `caution={cautionOf(exercise, v)}` and `defaultOpen={isFirstTime(state)}`; HowTo stays keyed by `state.index`. Style `.take-care` in `src/player/player.css`: muted text with a small icon, not an alarm colour; check that the controls don't move at 360 × 640 with How to open.
- [X] T015 [US1] In `src/player/PlayerScreen.test.tsx`: an exercise not in history opens with How to expanded and the Take care text visible; one in history opens collapsed and shows the note after tapping How to.
- [X] T016 [P] [US1] In `src/screens/ExerciseDetail.tsx`: after the How to steps, a section "Take care" (`aria-labelledby`) with `cautionOf(exercise, version)` for the selected version; the Equipment fact uses `equipmentOf(exercise, version)` filtered of `none` (or "No equipment"). Add `src/screens/ExerciseDetail.test.tsx` (follow the setup in `Library.test.tsx`): the note shows, and switching to a version with its own note shows that one (use a version from US3 once it exists, or assert the exercise note).
- [X] T017 [P] [US1] In `src/screens/Review.tsx`: under each version's cues, `<p className="small"><strong>Take care:</strong> {cautionOf(e, v)}</p>`.

**Checkpoint**: `npm test`, `npm run build` pass; Library pages and the player show notes.

---

## Phase 4: User Story 2 - More kettlebell exercises, one bell (P1)

**Goal**: Ten new single-bell exercises, findable by searching "kettlebell".

**Independent Test**: Quickstart "Figures" and "In the app" steps 1 and 6.

### Figure: the bell between hands

- [X] T018 [US2] In `src/exercises/types.ts`: `export type BellHand = 'N' | 'F' | 'both' | 'back'`; `Props.bell` gains `at?: BellHand[]` ("one per keyframe; overrides `hand`. 'back' = both hands behind the body, drawn behind").
- [X] T019 [US2] In `src/figure/geometry.ts`: export `bellAtPhase(spec: FigureSpec, pose: Pose, transition: number, k: number): { handle: Point; body: Point; behind: boolean }`. Without `at`: `bellAt(pose, bell)` and `behind = bell.hand === 'F'`. With `at`: compute the anchor for `at[transition]` and `at[(transition + 1) % n]` on the given (interpolated) pose (`'back'` uses the wrist midpoint like `'both'`), lerp handle and body by `k`, and `behind` from the first hand while `k < 0.5`, else the second (`'F'` and `'back'` are behind). Add cases to `src/figure/geometry.test.ts`.
- [X] T020 [US2] In `src/figure/Figure.tsx`: replace `bellAt(pose, bell)` and `bellBehind = bell?.hand === 'F'` with `bellAtPhase(spec, pose, phase.transition, phase.k)`. Add a `Figure.test.tsx` case: a spec with `at: ['N','back']` draws the bell before the body at frame 1 and after it at frame 0.
- [X] T021 [US2] In `src/exercises/exercises.test.ts`: when `bell.at` is set, `at.length === keyframes.length`.

### Search

- [X] T022 [US2] In `src/exercises/index.ts` `searchExercises`: add the `EXERCISE_EQUIPMENT_LABEL` of every equipment of the exercise and its versions (not `none`) to the haystack. Test in `exercises.test.ts`: "kettlebell" finds `goblet-squat` and every exercise whose equipment includes `kettlebell`. Run `src/screens/Library.test.tsx` and adjust only if a count changed for a real reason.

### Exercises (each its own file)

- [X] T023 [P] [US2] Create `src/exercises/data/suitcase-carry.ts`: id `suitcase-carry`, "Suitcase carry", strength, beginner, worksAreas `['core','upperBack','arms','glutes']`, loadsAreas `['lowerBack']`, equipment `['kettlebell']`, standing, moderate, phases `['main']`, tags `[]`. Front view marching in place (like `march-in-place.ts`), bell `{ hand: 'N', hang: 'down' }` at the figure's right side, shoulders level. Standard: time 30 `[20,45]` per side, two keyframes (right knee up / left knee up), labels "Lift one knee, stay tall" / "Now the other". Easier: stand still holding the bell, time 20 `[15,30]` per side. Harder: march with a 2-second pause on one foot, time 30 `[20,45]` per side. If `paceOf` gives Hold for the marching versions, set `pace: 'slow'` on them. Caution: "Stay upright; don't lean toward the bell. Put it down when your grip starts to fade."
- [X] T024 [P] [US2] Create `src/exercises/data/kickstand-deadlift.ts`: id `kickstand-deadlift`, "Kickstand deadlift", strength, beginner, worksAreas `['glutes','hamstrings','lowerBack','core']`, loadsAreas `['lowerBack']`, equipment `['kettlebell']`, standing, moderate, `['main']`, tags `['boneLoading']`. Side view like `kettlebell-deadlift.ts`, near foot forward flat, far foot back on its toes beside the front heel; bell `both` down between the feet. Standard: reps 8 `[6,10]`, 2 sets, per side, `secondsPerRep` 4; labels "Hinge, hips back" / "Stand tall, squeeze"; breath in down, out up. Easier: hinge only halfway, reps 8 `[6,10]`. Harder: 3-second lowering, reps 6 `[5,8]`, `secondsPerRep` 6. Caution: "Keep your back flat and hinge from the hips. Use a light bell until the hinge feels natural."
- [X] T025 [P] [US2] Create `src/exercises/data/single-leg-deadlift.ts`: id `single-leg-deadlift`, "Single-leg deadlift", strength, **intermediate**, worksAreas `['hamstrings','glutes','ankles','core']`, loadsAreas `['lowerBack','ankles']`, equipment `['kettlebell']`, standing, moderate, `['main']`, tags `['balance','boneLoading']`. Side view: stand on the far leg, the near leg reaches back as the body tips forward; bell `N` down. Standard: reps 6 `[5,8]`, 2 sets, per side, `secondsPerRep` 5. Easier: far hand on a chair back (props.chair), equipment `['kettlebell','chair']`, reps 6 `[5,8]`. Caution: "Keep a wall or chair within reach. Hips stay level; stop if your lower back, not your hips, does the work."
- [X] T026 [P] [US2] Create `src/exercises/data/half-kneeling-press.ts`: id `half-kneeling-press`, "Half-kneeling press", strength, beginner, worksAreas `['shoulders','arms','core','upperBack']`, loadsAreas `['shoulders','knees']`, equipment `['kettlebell','mat']`, kneeling, moderate, `['main']`, tags `[]`. Side view: near knee down, far foot forward; bell `N` arm, from the shoulder to straight overhead (the side of the down knee). Standard: reps 6 `[5,8]`, 2 sets, per side, `secondsPerRep` 4. Easier: press to eye height, reps 6 `[5,8]`. Caution: "Skip it if lifting your arm overhead hurts your shoulder. Ribs down, no back arch; pad under the knee."
- [X] T027 [P] [US2] Create `src/exercises/data/floor-press.ts`: id `floor-press`, "Floor press", strength, beginner, worksAreas `['chest','arms','shoulders']`, loadsAreas `['shoulders']`, equipment `['kettlebell','mat']`, lying, moderate, `['main']`, tags `[]`. Side view lying on the back, head left, knees bent; near upper arm on the mat at about 45°, forearm up, bell `N` arm; press straight up over the shoulder and lower until the elbow touches the mat. Standard: reps 8 `[6,10]`, 2 sets, per side, `secondsPerRep` 4. Easier: both hands on the bell, bell `both` arm, reps 10 `[8,12]`, not per side. Caution: "Roll onto your side to pick the bell up and put it down. Lower slowly; elbow about 45° from your body."
- [X] T028 [P] [US2] Create `src/exercises/data/goblet-reverse-lunge.ts`: id `goblet-reverse-lunge`, "Goblet reverse lunge", strength, beginner, worksAreas `['quads','glutes','hamstrings','core']`, loadsAreas `['knees']`, equipment `['kettlebell']`, standing, moderate, `['main']`, tags `['boneLoading','balance']`. Side view, goblet hold like `goblet-squat.ts`; step the near leg back and lower the back knee toward the mat, then step in. Standard: reps 6 `[5,8]`, 2 sets, per side, `secondsPerRep` 4. Easier: bell in the near hand down, far hand on a chair (`['kettlebell','chair']`), small step, reps 6 `[4,8]`. Harder: 2-second pause at the bottom, reps 6 `[5,8]`, `secondsPerRep` 6. Caution: "Learn it without the bell first. Take a short step back; skip it if your front knee hurts."
- [X] T029 [P] [US2] Create `src/exercises/data/kettlebell-pullover.ts`: id `kettlebell-pullover`, "Kettlebell pullover", strength, beginner, worksAreas `['upperBack','shoulders','chest','core']`, loadsAreas `['shoulders']`, equipment `['kettlebell','mat']`, lying, moderate, `['main']`, tags `[]`. Side view lying, head left, knees bent; both hands on the horns, bell `both` arm, arms from straight above the chest to back beside the head and return. Standard: reps 8 `[6,10]`, 2 sets, `secondsPerRep` 5; breath in going back, out returning. Easier: only to above the forehead, reps 8 `[6,10]`. Caution: "Use a light bell and a firm grip. Stop where your ribs start to lift off the mat."
- [X] T030 [P] [US2] Create `src/exercises/data/around-the-world.ts`: id `around-the-world`, "Around the world", **mobility**, beginner, worksAreas `['core','shoulders','arms']`, loadsAreas `[]`, equipment `['kettlebell']`, standing, moderate, phases `['warmup','main']`, tags `[]`. Front view with a `ring` at the waist (like `hip-circles.ts`) and `bell: { hand: 'N', hang: 'down', at: ['N','both','F','back'] }`: right side → front → left side → behind. Standard: reps 5 `[3,8]`, 1 set, `repsNote: 'each direction'`, `secondsPerRep` 4. Easier: pass hand to hand in front only, two keyframes, `at: ['N','F']`, no ring, reps 8 `[6,10]`. Caution: "Keep your hips still and the bell close to your body. Start with a light bell."
- [X] T031 [P] [US2] Create `src/exercises/data/kettlebell-windmill.ts`: id `kettlebell-windmill`, "Kettlebell windmill", strength, **intermediate**, worksAreas `['core','shoulders','hamstrings','hips']`, loadsAreas `['shoulders','lowerBack']`, equipment `['kettlebell']`, standing, moderate, `['main']`, tags `[]`. Front view: feet turned out; the bell arm (`N`, arm) straight overhead stays vertical while the hips push out and the body hinges down to the side, the free hand sliding down the leg. Standard: reps 4 `[3,6]`, 2 sets, per side, `secondsPerRep` 6. Easier: bell in the low hand (`F`, down), top arm empty overhead, reps 5 `[4,6]`. Caution: "Learn it without the bell first. Keep your eyes on the top hand; stop if your lower back or shoulder pinches." (Careful: "pinches" is in a caution, which is allowed; only steps and cues are checked.)
- [X] T032 [P] [US2] Create `src/exercises/data/half-get-up.ts`: id `half-get-up`, "Half get-up", strength, **intermediate**, worksAreas `['shoulders','core','arms']`, loadsAreas `['shoulders','wrists']`, equipment `['kettlebell','mat']`, lying, moderate, `['main']`, tags `[]`. Side view lying, head left, near knee bent; bell `N` arm, arm vertical throughout. Standard: three keyframes: lying → up on the far elbow → up on the far hand; reps 3 `[2,5]`, 2 sets, per side, `secondsPerRep` 8. Easier: to the elbow only (two keyframes), reps 3 `[2,5]`. Caution: "Practise first with a shoe balanced on your fist. Wrist straight, arm vertical, eyes on the bell." If the far elbow and hand can't be shown clearly, flag it for owner review rather than adding a pose.
- [X] T033 [US2] Register the ten in `src/exercises/index.ts` after `kettlebellSwing` under `// Batch 9 (016): single-bell kettlebell`, imports grouped the same way. In `src/exercises/exercises.test.ts`: add the ten to the "needs a kettlebell in every version" and "draws the bell" lists; add `around-the-world` to the Mobility list; expect level `intermediate` for `single-leg-deadlift`, `kettlebell-windmill`, `half-get-up`; update the library count to 97.
- [X] T034 [US2] In `src/planner/plan.test.ts`: for a beginner with a kettlebell, a plan that includes any of the three intermediate ones uses `easier`; for a person without a kettlebell, none of the ten appears across many days.
- [X] T035 [US2] Render figures (quickstart "Figures", both styles) for the ten; look at every keyframe and fix coordinates until the bell sits at the hand, limbs keep their length, nothing goes below the mat.

**Checkpoint**: library 97; `npm test` passes; renders look right.

---

## Phase 5: User Story 3 - Harder versions for the first seven kettlebell moves (P2)

**Goal**: Each existing kettlebell exercise has Easier, Standard and Harder.

**Independent Test**: Quickstart "In the app" steps 1 and 6 (advanced).

- [X] T036 [P] [US3] `src/exercises/data/kettlebell-row.ts` harder: bent-over row with no chair, free hand on the far thigh, `equipment: ['kettlebell']`, own `caution` ("Without the chair your lower back works harder: keep it flat and stop if it aches."), reps 8 `[6,10]`, 2 sets, per side.
- [X] T037 [P] [US3] `src/exercises/data/kettlebell-swing.ts` harder: one-arm swing, bell `N` down, reps 8 `[6,10]`, 2 sets, `perSide: true`.
- [X] T038 [P] [US3] `src/exercises/data/goblet-squat.ts` harder: 3-second pause at the bottom, reps 6 `[5,8]`, 2 sets, `secondsPerRep` 7.
- [X] T039 [P] [US3] `src/exercises/data/kettlebell-deadlift.ts` harder: suitcase deadlift, bell `N` down beside the near foot, reps 6 `[5,8]`, 2 sets, `perSide: true`.
- [X] T040 [P] [US3] `src/exercises/data/kettlebell-halo.ts` harder: half-kneeling halo, `equipment: ['kettlebell','mat']`, `position: 'kneeling'`, same dose shape as standard.
- [X] T041 [P] [US3] `src/exercises/data/kettlebell-press.ts` harder: 3-second lowering, reps 5 `[4,6]`, 2 sets, per side, `secondsPerRep` 6.
- [X] T042 [P] [US3] `src/exercises/data/kettlebell-curl.ts` harder: hammer curl, one hand, bell `N` arm, reps 8 `[6,10]`, 2 sets, `perSide: true`.
- [X] T043 [US3] In `src/planner/plan.test.ts`: an advanced profile with a kettlebell gets `harder` for these exercises when planned; in `ExerciseDetail.test.tsx` the harder row shows its own note and "Kettlebell" only. Render the seven (both styles) and check every harder row.

**Checkpoint**: `npm test` passes; harder rows render correctly.

---

## Phase 6: User Story 4 - Strap and blocks as equipment (P3)

**Goal**: Yoga strap and Yoga blocks are equipment choices; plans respect them.

**Independent Test**: Quickstart "In the app" step 5; the planner test below.

- [X] T044 [P] [US4] In `src/exercises/types.ts` add `'strap' | 'block'` to `Equipment`; in `src/exercises/index.ts` `EXERCISE_EQUIPMENT_LABEL` add `strap: 'Yoga strap'`, `block: 'Yoga blocks'`; in `src/profile/types.ts` `EQUIPMENT_LABEL` the same; in `src/screens/profileSections.tsx` append `'strap', 'block'` to `EQUIPMENT`. Defaults stay `['mat','chair','wall']`.
- [X] T045 [US4] In `src/planner/plan.test.ts`: a stand-in exercise whose `harder` needs `['block']` is never given `harder` without a block and is with one; extend the random-profile generator's equipment pool with `'strap'`, `'block'`. In `src/screens/Profile.test.tsx` (or `Setup.test.tsx`): Yoga strap and Yoga blocks are offered and unticked by default.

**Checkpoint**: `npm test` passes.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T046 [P] Update `AGENTS.md`: "Adding exercises" says every exercise needs a `caution` written to `specs/016-kettlebell-cautions/contracts/take-care.md` and that safety wording belongs there, not in steps or cues; `bell.at` for passing the bell; strap and blocks as equipment; the player's How to opens the first time.
- [X] T047 [P] Update `specs/002-exercise-library-player/data-model.md`: `caution` on Exercise and Version; equipment list with strap and block.
- [X] T048 Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format -- <changed files>`, `npm.cmd run format:check`, `npm.cmd run build` from PowerShell.
- [X] T049 Check in a real browser at phone (360 × 640) and tablet widths: exercise page note, player first time (How to open, controls in place) and second time, Profile equipment.
- [X] T050 Commit, then deploy the `batch-9` preview channel (quickstart "Owner review") and hand the owner the review link for figures and all notes. *The owner skipped the preview (2026-12-25): commit, push and PR only.*

---

## Dependencies & Execution Order

- **US1** (T001–T017) first: T001 before everything; T002 with T003–T010; T011 → T012, T013 → T014 → T015; T016, T017 after T001.
- **US2** (T018–T035) after T001: T018 → T019 → T020; T023–T032 in parallel after T018; T033 after T023–T032; T034, T035 after T033.
- **US3** (T036–T043) after T001; independent of US2 (T043 uses T016's test file).
- **US4** (T044–T045) independent; may go any time after T001.
- **Polish** last.

## Parallel Example

```text
US1: T003, T004, T005, T006, T007, T008, T009, T010 (different data files), and T016, T017
US2: T023 … T032 (one file each)
US3: T036 … T042 (one file each)
```

## Implementation Strategy

1. MVP: US1 (notes everywhere, first-time How to). Ship-ready on its own.
2. US2: the ten exercises, the main request.
3. US3 and US4: small, independent.
4. Owner review of figures and notes on the preview channel before merge.
