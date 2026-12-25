---
description: "Tasks for yoga batches 10 and 11, strap and blocks in use (017)"
---

# Tasks: Yoga batches 10 and 11, strap and blocks in use

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md),
[contracts/yoga-content.md](contracts/yoga-content.md), [quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic. Exercise files are
validated by `src/exercises/exercises.test.ts` (no new test per file).

**Organization**: One phase per user story. Two merges: story 1 first, then stories 2 and 3 (research R8).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files, no dependency on an unfinished task.

## Rules that apply to every exercise file

Read [AGENTS.md](../../AGENTS.md) "Adding exercises" and the [contract](contracts/yoga-content.md) first.

- **data-model.md decides** the id, name, level, position, view, equipment, areas, intensity, phases, tags,
  versions and doses. Don't change them to make a figure easier; raise it with the owner instead.
- Figure box 250 × 180, mat top y = 152. Limb lengths roughly thigh 42, shin 42, upper arm 30, forearm 28,
  except where a task says a limb is drawn short. Side view: head left by default, `N` near side, `F` far
  side. Front view: `N` = the figure's right, drawn on the viewer's left.
- A hold has two keyframes: 0 = getting in, 1 = the pose (it stays on 1). Every transition has a label and
  1–2 arrows; a hold needs no `breath`. Repeated side-view moves have `breath` per transition, and
  repetitions need `secondsPerRep`.
- 2–6 steps and 2–3 cues per version; name ≤ 40 characters. Steps tell a person how to get in, hold, and
  come out; `perSide` poses say to switch sides.
- `caution`: 1–2 sentences, 20–180 characters, from the "Take care" column of spec FR-002 or FR-003, in
  016's order: when to skip or stop → one thing to watch → how to make it easier. No safety wording in steps
  or cues (`/\b(pain|painful|pinch|pinches|stop if)\b/i`).
- New files export a camelCase const and are not registered until the story's registration task.

---

## Phase 1: Setup

No setup: no new dependency or config. Branch `017-yoga-batch` exists.

## Phase 2: Foundational

Nothing blocks all stories. The blocks drawing belongs to story 1, which needs it first.

---

## Phase 3: User Story 1 - Standing and strength yoga (P1) 🎯 MVP

**Goal**: Twelve new poses in the Library and in plans, with yoga blocks drawn where a pose uses them.

**Independent Test**: Quickstart: figures of the twelve; Half moon and Half sun salutation in the browser;
`npm test` counts 109 exercises.

### Drawing the blocks

- [X] T001 [US1] In `src/exercises/types.ts` add `export interface Block { x: number; y?: number; size: 'low' | 'medium' | 'tall' }` ("`x` the middle, `y` the bottom edge, default 152, the mat top") and `blocks?: Block[]` to `Props` ("yoga blocks, fixed for the whole movement, drawn behind the body (017)").
- [X] T002 [US1] In `src/figure/geometry.test.ts` add `describe('blockRect (017)')`: `low` is 23 × 10, `medium` 23 × 15, `tall` 15 × 23; the rectangle is centred on `x` and its bottom edge is at 152 by default or at `y`; a `low` block with `y: 142` sits exactly on a `low` block at the default.
- [X] T003 [US1] In `src/figure/geometry.ts` add `blockRect(block: Block): { x: number; y: number; width: number; height: number }` to pass T002.
- [X] T004 [US1] In `src/figure/Figure.tsx` draw `spec.props.blocks` as `<rect className="fm-block" rx="2">` after the wall, seat and chair and before the ring and body. Classic: fill `var(--figure-block)`; Doodle: fill `var(--doodle-paper)`, stroke `var(--doodle-ink)`, width 2. Add `--figure-block` beside `--figure-bell` in `src/index.css`: clearly darker than `--figure-prop` and `--figure-mat`, and different from the body and the arrows. In `src/figure/Figure.test.tsx`: one `.fm-block` per block, in both styles, before the body in the SVG; none without `blocks`.

### The twelve poses (one file each)

- [X] T005 [P] [US1] Create `src/exercises/data/chair-pose.ts`: "Chair pose", `batch: 10`. Settings and doses from data-model.md, row `chair-pose`. Start from `goblet-squat.ts` (side squat) without the bell. Key poses: 0 standing tall; 1 hips back and down, thighs at about 45°, torso leaning a little. E shallower, wrists on the thighs; H arms overhead in line with the torso.
- [X] T006 [P] [US1] Create `src/exercises/data/crescent-lunge.ts`: "Crescent lunge", `batch: 10`. Settings and doses from data-model.md, row `crescent-lunge`. Start from `split-squat.ts` (side lunge). Key poses: 0 standing in a split stance, legs long; 1 front knee bent over the ankle, back leg long, heel up, torso upright. E shorter stance; H arms overhead.
- [X] T007 [P] [US1] Create `src/exercises/data/warrior-three.ts`: "Warrior three", `batch: 10`. Settings and doses from data-model.md, row `warrior-three`. Start from `single-leg-deadlift.ts` without the bell or chair. Key poses: 0 standing; 1 tipped forward on the far leg, torso and near leg level, wrists at the hips. E near toes on the mat behind, torso halfway; H arms forward in line with the torso.
- [X] T008 [P] [US1] Create `src/exercises/data/triangle-pose.ts`: "Triangle pose", `batch: 10`. Settings and doses from data-model.md, row `triangle-pose`. Start from `warrior-two.ts` (front, wide stance) and `kettlebell-windmill.ts` (tilted torso). Key poses: 0 wide stance, arms out level; 1 torso tipped to the side over a long leg, lower wrist on the shin, upper arm straight up. E shorter stance, wrist above the knee; H wrist at the ankle.
- [X] T009 [P] [US1] Create `src/exercises/data/goddess-pose.ts`: "Goddess pose", `batch: 10`. Settings and doses from data-model.md, row `goddess-pose`. Start from `warrior-two.ts` (front, wide stance). Key poses: 0 wide stance, legs long; 1 both knees bent out over the ankles, hips lower, torso upright, hands together at the chest. E shallower, wrists on the thighs; H deeper, upper arms level, forearms up.
- [X] T010 [P] [US1] Create `src/exercises/data/half-moon.ts`: "Half moon", `batch: 10`. Settings and doses from data-model.md, row `half-moon`. Start from `kettlebell-windmill.ts` (front, tilted torso). Key poses: 0 standing leg bent, hand on the block, other toes on the mat; 1 torso level, top leg out level to the side, lower arm straight down to the block. `props.blocks` one `tall` under the lower wrist (H `medium`). The wall is behind the figure: don't draw it, name it in the steps. H top arm straight up, else wrist on the top hip.
- [X] T011 [P] [US1] Create `src/exercises/data/dancer-pose.ts`: "Dancer pose", `batch: 10`. Settings and doses from data-model.md, row `dancer-pose`. Start from `standing-thigh-stretch.ts` (side, wall, foot held). Key poses: 0 standing, near foot held behind, far hand on the wall; 1 near knee and foot lifted back, torso leaning toward the wall. E almost upright; H leaning further. `props.wall` in every version.
- [X] T012 [P] [US1] Create `src/exercises/data/cobra.ts`: "Cobra", `batch: 10`. Settings and doses from data-model.md, row `cobra`. Start from `sphinx.ts` (side, on the front). Key poses: 0 lying, hands under the shoulders; 1 chest lifted, elbows bent, hips down (use `ctrl` for the curve). E lower; H wrists just off the mat in 1. Reps: `breath` in up, out down.
- [X] T013 [P] [US1] Create `src/exercises/data/camel-pose.ts`: "Camel pose", `batch: 10`. Settings and doses from data-model.md, row `camel-pose`. Start from `low-lunge.ts` (kneeling) and `chest-opener.ts` (open chest). Key poses: 0 kneeling tall; 1 chest lifted and back, hips over the knees (`ctrl` for the curve), hands down behind. S `props.blocks` two `tall` beside the heels, wrists on them; E wrists on the lower back, no blocks; H wrists at the heels, no blocks. E and H `equipment: ['mat']`.
- [X] T014 [P] [US1] Create `src/exercises/data/dolphin-pose.ts`: "Dolphin pose", `batch: 10`. Settings and doses from data-model.md, row `dolphin-pose`. Start from `downward-dog.ts` and `plank.ts` (forearms). Key poses: 0 forearms and knees on the mat; 1 hips up and back, forearms down, head between the upper arms, off the mat. E knees well bent; H legs long.
- [X] T015 [P] [US1] Create `src/exercises/data/boat-pose.ts`: "Boat pose", `batch: 10`. Settings and doses from data-model.md, row `boat-pose`. Start from `dead-bug.ts` (limbs) and `butterfly.ts` (sitting dose and mat). Key poses: 0 sitting, knees bent, feet down; 1 leaning back with a long back, shins level, arms forward. E toes on the mat, wrists behind the thighs; H legs straight, making a V.
- [X] T016 [P] [US1] Create `src/exercises/data/half-sun-salutation.ts`: "Half sun salutation", `batch: 10`. Settings and doses from data-model.md, row `half-sun-salutation`. Start from `forward-fold.ts` and `sunrise-breath.ts`. Key poses: Four keyframes: arms overhead, fold, half lift (back level, fingertips at the shins), fold. `breath` out, in, out, in. E knees bent, wrists at the thighs; H the same poses, slower. Reps; pace comes out as flowing.

### Registration, rules and checks

- [X] T017 [US1] In `src/exercises/index.ts` import and append the twelve, in the order of T005–T016, at the end of `allExercises` under `// Batch 10 (017): standing and strength yoga`. In `src/exercises/exercises.test.ts`: change the batch 9 test to `allExercises.filter((e) => e.batch <= 9)` having length 97 and `slice(87, 97)` being batch 9; add `describe('batch 10 (017)')`: 109 exercises, `slice(97, 109)` all batch 10 and yoga; exactly `warrior-three`, `half-moon`, `dancer-pose`, `camel-pose` and `boat-pose` are above beginner, all intermediate.
- [X] T018 [US1] In `src/exercises/exercises.test.ts` add `describe('yoga blocks and strap (017)')`: a version whose equipment includes `block` has at least one entry in `figure.props.blocks`, and a version whose equipment doesn't has none; every block lies inside the box (x 8–242, bottom edge ≤ 152). (T040 adds the strap.)
- [X] T019 [US1] In `src/planner/plan.test.ts` add `describe('yoga batches (017)')`. (a) Missing gear: for every exercise with `batch >= 10`, each level, go-easy off and on (`goEasyAreas: e.loadsAreas`), and all 32 combinations of `mat, chair, wall, strap, block`, `chooseVersion` in `ROUTINES.weekend` is null or ranks (easier 0, standard 1, harder 2) no higher than with all five. (b) A beginner with all gear gets `easier` for every intermediate exercise of these batches. (c) With yoga set to `lots`, plans across 60 days for Strength keeper and Weekend longer include batch 10 exercises. Pass `today` explicitly, as the 016 tests do.
- [X] T020 [US1] Render the twelve in both styles (quickstart "Figures") and look at every keyframe. Fix coordinates until every hand on a block rests on its top edge, limbs keep their length, nothing is below the mat, and Doodle faces look the right way (set `nose` if not).
- [X] T021 [US1] Update `AGENTS.md` "Adding exercises" (blocks: `props.blocks`, sizes, drawn when needed; missing gear must never give a harder version, tested) and `specs/002-exercise-library-player/data-model.md` (`Props.blocks`). In AGENTS.md link `specs/017-yoga-batch/contracts/yoga-content.md`.
- [X] T022 [US1] From PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format -- <changed files>`, `npm.cmd run format:check`, `npm.cmd run build`. Fix what fails; if an existing planner, freshen or starter test fails because the library grew, check the behaviour before changing the test.
- [X] T023 [US1] Check in a real browser at 360 × 640 and tablet width: Half moon, Camel and Half sun salutation on the exercise page and in the player; Library search "blocks".
- [X] T024 [US1] Give the owner the rendered figures and the twelve Take care notes. After their go-ahead: commit, push, open the batch 10 pull request. Don't merge it.

**Checkpoint**: Batch 10 can be merged and used on its own. Continue on a branch from the updated `main`.

---

## Phase 4: User Story 2 - Hips and restful yoga with strap and blocks (P2)

**Goal**: Ten hip and restful poses, with the strap and blocks drawn.

**Independent Test**: Quickstart: figures of the ten; searches "blocks" and "strap"; without either ticked,
no plan has a version that needs them.

### Drawing the strap

- [ ] T025 [US2] In `src/exercises/types.ts` add `strap?: { hands: 'N' | 'F' | 'both'; foot?: 'N' | 'F' }` to `Props` ("a yoga strap: from the holding hand(s) to the sole of `foot`, or between the two hands (017)").
- [ ] T026 [US2] In `src/figure/geometry.test.ts` add `describe('strapLines (017)')`: with `foot`, one line per holding hand from the wrist to the midpoint of that foot's ankle and toe; without `foot`, one line between the wrists; the lines follow an interpolated pose.
- [ ] T027 [US2] In `src/figure/geometry.ts` add `strapLines(pose: Pose, strap: NonNullable<Props['strap']>): [Point, Point][]` to pass T026.
- [ ] T028 [US2] In `src/figure/Figure.tsx` draw the lines as `<line className="fm-strap">` after the body and before the arrows, width 3, round caps, `var(--figure-strap)` in Classic and `var(--doodle-ink)` in Doodle. Add `--figure-strap` in `src/index.css`, readable on both the card and the body, and different from the arrow colour. In `src/figure/Figure.test.tsx`: two `.fm-strap` lines for both hands to a foot, one between the hands, none without `strap`.

### The ten poses (one file each)

- [ ] T029 [P] [US2] Create `src/exercises/data/lying-hamstring-stretch.ts`: "Lying hamstring stretch", `batch: 11`. Settings and doses from data-model.md, row `lying-hamstring-stretch`. Start from `knee-to-chest.ts` (side, on the back). Key poses: 0 near knee over the hip, strap on the foot; 1 near leg long and up. `props.strap { hands: 'both', foot: 'N' }`. E far knee bent, foot down; S and H far leg long; H near leg closer to the chest.
- [ ] T030 [P] [US2] Create `src/exercises/data/pigeon-pose.ts`: "Pigeon pose", `batch: 11`. Settings and doses from data-model.md, row `pigeon-pose`. Start from `low-lunge.ts` (kneeling, side). Key poses: 0 on hands and knees, near knee moving forward; 1 near shin on the mat in front, far leg long behind, hip on the block, hands down in front. `props.blocks` one `low` under the near hip; E two stacked; H one `low`, torso folded over the shin.
- [ ] T031 [P] [US2] Create `src/exercises/data/garland-squat.ts`: "Garland squat", `batch: 11`. Settings and doses from data-model.md, row `garland-squat`. Start from `goddess-pose.ts` (front, knees out). Key poses: 0 standing, feet wide; 1 low squat sitting on the block, elbows inside the knees, palms together. `props.blocks` one `tall`; E two stacked `medium`; H one `low`.
- [ ] T032 [P] [US2] Create `src/exercises/data/cow-face-arms.ts`: "Cow-face arms", `batch: 11`. Settings and doses from data-model.md, row `cow-face-arms`. Start from `chest-opener.ts` (standing, arms behind). Key poses: 0 arms down, strap in the near hand; 1 near elbow up beside the head with the hand behind the neck, far hand behind the lower back, strap taut just behind the back's outline. `props.strap { hands: 'both' }`. E hands far apart; H almost touching. Position standing.
- [ ] T033 [P] [US2] Create `src/exercises/data/supported-fish.ts`: "Supported fish", `batch: 11`. Settings and doses from data-model.md, row `supported-fish`. Start from `pelvic-tilts.ts` (side, on the back). Key poses: 0 sitting, leaning back on the hands; 1 lying back, chest open over the block (`ctrl` for the curve), arms out, head supported. `props.blocks` `medium` under the upper back and `medium` under the head; E one `low` under the upper back. No harder.
- [ ] T034 [P] [US2] Create `src/exercises/data/supported-bridge.ts`: "Supported bridge", `batch: 11`. Settings and doses from data-model.md, row `supported-bridge`. Start from `glute-bridge.ts`. Key poses: 0 lying, knees bent; 1 hips up, resting on the block. `props.blocks` one `medium` under the hips (E `low`), drawn in both keyframes. H near leg long; `perSide: true`.
- [ ] T035 [P] [US2] Create `src/exercises/data/reclined-bound-angle.ts`: "Reclined bound angle", `batch: 11`. Settings and doses from data-model.md, row `reclined-bound-angle`. Start from `supine-twist.ts` (side, on the back) and `butterfly.ts` (soles together). Key poses: 0 lying, knees up; 1 soles together, near knee low on its block, thigh drawn short. `props.blocks` one `low` under each knee; E two `medium`, feet further away. No harder.
- [ ] T036 [P] [US2] Create `src/exercises/data/legs-up-the-wall.ts`: "Legs up the wall", `batch: 11`. Settings and doses from data-model.md, row `legs-up-the-wall`. Start from `knee-to-chest.ts` (on the back) and `wall-sit.ts` (wall). Key poses: 0 lying side-on, knees bent near the wall; 1 legs long up the wall. `props.wall` in S and H. E calves on a chair seat: `props.chair`, `equipment: ['mat', 'chair']`. H one leg a little lower to show legs wide.
- [ ] T037 [P] [US2] Create `src/exercises/data/happy-baby.ts`: "Happy baby", `batch: 11`. Settings and doses from data-model.md, row `happy-baby`. Start from `knee-to-chest.ts`. Key poses: 0 knees to the chest; 1 thighs open beside the ribs, shins upright, hands on the feet. E wrists behind the thighs; H knees straighter.
- [ ] T038 [P] [US2] Create `src/exercises/data/body-scan.ts`: "Body-scan relaxation", `batch: 11`. Settings and doses from data-model.md, row `body-scan`. Start from `pelvic-tilts.ts`. Key poses: 0 lying, knees bent; 1 legs long, arms a little away from the sides. E stays knees bent: 0 arms on the belly, 1 arms by the sides. Steps name the parts to relax in order, feet to face. No harder.

### Registration, rules and checks

- [ ] T039 [US2] In `src/exercises/index.ts` append the ten, in the order of T029–T038, under `// Batch 11 (017): hips and restful yoga`. In `src/exercises/exercises.test.ts` add `describe('batch 11 (017)')`: 119 exercises, `slice(109, 119)` all batch 11, yoga and gentle; only `pigeon-pose` is intermediate; the six restful poses of FR-005 have phases `['cooldown']`, targets of 45–120 seconds, and a range up to at most 180 (300 for `legs-up-the-wall` and `body-scan`). Make the batch 10 count `batch <= 10`.
- [ ] T040 [US2] In `src/exercises/exercises.test.ts` extend `describe('yoga blocks and strap (017)')`: a version whose equipment includes `strap` has `figure.props.strap`, others don't; without `foot`, `hands` is `'both'`. Searching "strap" and "blocks" finds exactly the exercises with a version that needs them.
- [ ] T041 [US2] In `src/planner/plan.test.ts`, in the 017 describe: (a) across 200 plans over all routines, a person without strap and blocks gets no version that needs them; (b) with mat, chair and wall only, intermediate level, 14 of the 22 exercises have a version in `ROUTINES.weekend`; (c) with blocks, Calm morning cool-downs across 60 days include a batch 11 exercise that needs blocks; (d) when a Calm morning's cool-down has `body-scan` as its only `breathing` exercise, it is last. T019's checks cover batch 11 through `batch >= 10`.
- [ ] T042 [US2] Render the ten in both styles and look at every keyframe: the body rests on each block, the strap is taut and meets the hand and sole, limbs keep their length except thighs drawn short on purpose. If Pigeon, Cow-face arms, Reclined bound angle or Happy baby still can't be read, tell the owner and suggest dropping it.

**Checkpoint**: All 22 poses are in the Library.

---

## Phase 5: User Story 3 - Blocks and strap with poses already in the library (P3)

**Goal**: A With blocks or With a strap line in How to that says what to do and what changes, for people who
have the gear.

**Independent Test**: Quickstart: Forward fold and Hamstring stretch with the gear ticked and unticked.

- [ ] T043 [US3] In `src/exercises/types.ts` add `withGear?: { gear: 'strap' | 'block'; text: string }` to `Version` ("how to use gear this version doesn't need, and what changes; see `specs/017-yoga-batch/contracts/yoga-content.md`"). In `src/exercises/index.ts` add `gearLine(version: Version, equipment: readonly Equipment[]): { label: string; text: string } | null` beside `cautionOf`: null without `withGear` or when `equipment` lacks the gear; label "With blocks" or "With a strap".
- [ ] T044 [US3] In `src/exercises/exercises.test.ts` add `describe('gear lines (017)')`: every `withGear.text` is 20–180 characters, 1–2 sentences, has no safety wording and doesn't start with "With"; its gear isn't in that version's equipment; exactly these exercises have one on `standard`: `forward-fold`, `low-lunge`, `childs-pose`, `butterfly`, `triangle-pose`, `crescent-lunge` (block) and `hamstring-stretch` (strap); `gearLine` returns the label and text with the gear and null without.
- [ ] T045 [P] [US3] Add `withGear` with the exact texts and versions from data-model.md "Gear lines" to `src/exercises/data/forward-fold.ts`, `low-lunge.ts`, `childs-pose.ts`, `butterfly.ts`, `hamstring-stretch.ts`, `triangle-pose.ts` and `crescent-lunge.ts`. Change nothing else in them.
- [ ] T046 [US3] In `src/screens/ExerciseDetail.tsx` show `gearLine(version, profile.equipment)` after the steps and before Take care, as a paragraph with class `gear-line` and the label in bold ("With blocks: "). Add `.gear-line` to `src/app/app.css`: same padding and radius as `.take-care`, a neutral background, no warning colour. In `src/screens/ExerciseDetail.test.tsx`: Forward fold shows it with `block` in the profile, not without, and not on Easier or Harder.
- [ ] T047 [US3] In `src/player/PlayerScreen.tsx` add the prop `equipment?: HomeEquipment[]` (default `[]`), and pass `gearLine(v, equipment)` to `HowTo`, shown after Take care and before the range. Pass `profile.equipment` from `src/app/Shell.tsx` to `PlayerScreen` and `SetPlayer`, through `src/player/SetPlayer.tsx`, and from the profile in `src/player/PlanPlayer.tsx` (`profile?.equipment ?? []`). Don't change when How to opens (016).
- [ ] T048 [US3] In `src/player/PlayerScreen.test.tsx` add `describe('PlayerScreen gear line (017)')`: playing `single:forward-fold` with `equipment={['block']}` and How to open shows Take care, then "With blocks:", then the range; without it the line is absent; How to stays closed for an exercise done before.
- [ ] T049 [P] [US3] In `src/screens/Review.tsx` show the line under each version's cues, for every profile (`gearLine(v, ['strap', 'block'])`).

**Checkpoint**: All three stories work.

---

## Phase 6: Polish

- [ ] T050 [P] Update `AGENTS.md` (strap: `props.strap`; `withGear`: when to write one, on which versions, no safety wording) and `specs/002-exercise-library-player/data-model.md` (`Props.strap`, `Version.withGear`).
- [ ] T051 From PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format -- <changed files>`, `npm.cmd run format:check`, `npm.cmd run build`.
- [ ] T052 Check in a real browser at 360 × 640 and tablet width, following the quickstart table: strap and block poses in the player, the gear line on the page and in How to with the gear ticked and unticked, the player's controls staying put, nothing wider than the screen.
- [ ] T053 Give the owner the rendered figures, the ten Take care notes and the seven gear lines. After their go-ahead: commit, push, open the batch 11 pull request. Don't merge it.

---

## Dependencies & Execution Order

- **US1** (T001–T024): T001 → T002 → T003 → T004. T005–T016 after T001, in parallel. T017 after T005–T016;
  T018 and T019 after T017; T020 after T004 and T017; T021–T024 last.
- **US2** (T025–T042) needs US1's blocks drawing (T001–T004): T025 → T026 → T027 → T028. T029–T038 after
  T025, in parallel, except T031, which starts from US1's `goddess-pose.ts`. T039 after T029–T038; T040 and
  T041 after T039; T042 after T028 and T039.
- **US3** (T043–T049) needs Triangle and Crescent lunge from US1, nothing from US2: T043 → T045 → T044;
  T046, T047 and T049 after T043; T048 after T047.
- **Polish** after US2 and US3.

## Parallel Example

```text
US1: T005 … T016 (one file each)
US2: T029 … T038 (one file each)
US3: T045, T046 and T049 (different files)
```

## Implementation Strategy

1. **MVP**: US1, merged on its own as batch 10.
2. US2 and US3 on a new branch from the updated `main`, merged together as batch 11.
3. Draw in small groups: render after every three or four figures instead of all at the end. The five hard
   ones are listed in research R9.
