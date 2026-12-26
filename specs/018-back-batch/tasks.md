---
description: "Tasks for back batch 12: hips, back and upper body (018)"
---

# Tasks: Back batch 12, hips, back and upper body

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md),
[contracts/figure-additions.md](contracts/figure-additions.md), [quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic. Exercise files are
validated by `src/exercises/exercises.test.ts` (no new test per file).

**Organization**: One phase per user story. One merge is planned; story 1 can also ship alone.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files, no dependency on an unfinished task.

## Rules that apply to every exercise file

Read [AGENTS.md](../../AGENTS.md) "Adding exercises" and the [contract](contracts/figure-additions.md) first.

- **data-model.md decides** the id, name, technique, position, view, equipment, areas, intensity, phases,
  versions, doses, `secondsPerRep` and `holdShare`. All are `level: 'beginner'`, `batch: 12`, `tags: []`.
  Don't change them to make a figure easier; raise it with the owner instead.
- Figure box 250 × 180, mat top y = 152. Limb lengths roughly thigh 42, shin 42, upper arm 30, forearm 28,
  except where a task says a limb is drawn short. Side view: head left by default, `N` near side, `F` far
  side. Front view: `N` = the figure's right, drawn on the viewer's left.
- 2–4 key poses. Every transition has a label and 1–2 arrows (a two-pose figure may give only the outward
  arrows). Repeated side-view moves have `breath` per transition, except `forearm-stretch`.
- 2–6 steps and 2–3 cues per version; name ≤ 40 characters. `perSide` exercises say to switch sides.
- `caution`: the text for this exercise in spec FR-003, word for word. No safety wording in steps or cues
  (`/\b(pain|painful|pinch|pinches|stop if)\b/i`).
- New files export a camelCase const and are not registered until the story's registration task.
- Look at each figure as soon as it is drawn; don't leave all the rendering to the end.

---

## Phase 1: Setup

No setup: no new dependency or config. Branch `018-back-batch` exists.

## Phase 2: Foundational

Nothing blocks both stories. Hold share is in story 1, which uses it first; story 2 uses it too.

---

## Phase 3: User Story 1 - Back, core and hips on the mat (P1) 🎯 MVP

**Goal**: Five new mat exercises in the Library and in plans.

**Independent Test**: Quickstart: figures of the five; each plays with Try it; `npm test` counts 124 exercises.

### Hold share

- [X] T001 [US1] In `src/figure/geometry.test.ts` add `describe('hold share (018)')`: `timingFor('slow', 4, 24, 0.7)` gives hold 4.2 and move 1.8 (use `toBeCloseTo`); without the fourth argument the slow pace is still a quarter hold; flowing, brisk and hold give the same timing with and without it.
- [X] T002 [US1] In `src/exercises/types.ts` add `holdShare?: number` to `FigureSpec` ("share of each step spent still in the pose, 0–0.8, default 0.25; slow pace only (018)"). In `src/figure/geometry.ts` give `timingFor` a fourth parameter `holdShare = 0.25`, used only by `slow`, to pass T001, and update its comment. In `src/figure/Figure.tsx` pass `spec.holdShare`.
- [X] T003 [US1] In `src/exercises/exercises.test.ts`: (a) in `checkFigure`, require `breath` on a repeated side-view figure only when `(f.holdShare ?? 0) < 0.6`; (b) add `describe('figure additions (018)')`: every `holdShare` in the library is between 0 and 0.8 and belongs to a version whose `paceOf` is `slow`.

### The five exercises (one file each)

- [X] T004 [P] [US1] Create `src/exercises/data/kneeling-hip-reach.ts`: "Kneeling hip stretch with a reach", side view. Start from `low-lunge.ts` (`N` front leg, `F` back leg on the mat). Key poses: 0 kneeling tall, both arms down; 1 hips forward, far arm (the back leg's side) long overhead, near hand on the front thigh. `breath` in on the reach, out on the return. E: `position: 'standing'`, `equipment: ['none']`, long split stance from low-lunge's standing version, same arm reach. H: same poses, `holdShare: 0.5`, pause for a breath at the top. Steps must say it moves with the breath and is not held, so it reads differently from Low lunge.
- [X] T005 [P] [US1] Create `src/exercises/data/thread-the-needle.ts`: "Thread the needle", side view, timed hold. Start from `wrist-warm-up.ts` (hands and knees). Key poses: 0 all fours; 1 shoulders and head lowered to the mat, hips over the knees, near arm along the mat under the chest and drawn short (it points away from the viewer), far hand planted by the head. E: near arm slides only a little way, shoulders stay higher. H: far arm long and forward on the mat.
- [X] T006 [P] [US1] Create `src/exercises/data/open-book.ts`: "Open book", front view, repeats per side. Start from `side-plank.ts` (`lying`), knees bent and stacked. Key poses: 0 side-lying, both arms long in front, palms together; 1 top arm (`F`) straight up; 2 top arm open to the other side and drawn short, chest and head turned with it; the knees don't move. A fourth pose equal to 1 brings the arm back. E: two key poses, 0 and 1 (arm opens halfway). H: `holdShare: 0.5`, breathe with the arm open.
- [X] T007 [P] [US1] Create `src/exercises/data/mcgill-curl-up.ts`: "McGill curl-up", side view, repeats per side (swap the bent knee). Start from `dead-bug.ts` and `glute-bridge.ts` (lying on the back). Key poses: 0 lying, far knee bent with the foot down, near leg long, hands under the lower back, head down; 1 head and shoulders up a little, neck in line, lower back still. Exaggerate the lift slightly so it can be seen. `breath` out, in; `holdShare: 0.6` in every version. E: only the head lifts. H: same poses, longer. Steps say to hold each lift while breathing.
- [X] T008 [P] [US1] Create `src/exercises/data/prone-y-t-raises.ts`: "Prone Y and T raises", side view. Start from `prone-w-raises.ts`. Four key poses: 0 down, arms forward; 1 Y: arms long forward and up, chest up a little; 2 down; 3 T: arms out to the sides, drawn short because they point at the viewer. Labels name each shape ("Lift into a Y", "Lift into a T"). `breath` out, in, out, in. E: forehead stays down, only the arms lift. H: `holdShare: 0.5`. Steps explain both shapes in words.

### Registration, rules and checks

- [X] T009 [US1] In `src/exercises/index.ts` import and append the five, in the order of T004–T008, at the end of `allExercises` under `// Batch 12 (018): hips, back and upper body`. In `src/exercises/exercises.test.ts`: change the batch 11 count to `allExercises.filter((e) => e.batch <= 11)` having length 119; add `thread-the-needle` to the Stretching list and `kneeling-hip-reach` and `open-book` to the Mobility list; add `describe('batch 12 (018)')`: 124 exercises, everything from index 119 is batch 12 and beginner, and `focusFit(e, 'back')` is above 0 for all five.
- [X] T010 [US1] In `src/planner/plan.test.ts`, describe `yoga batches (017)`: keep `added` as `batch >= 10` for the missing-gear test only, and use a new list limited to batches 10 and 11 in the other two tests. In `yoga batch 11 (017)`, limit "at least 14 of the 22" to batches 10 and 11. Change no expected number.
- [X] T011 [US1] In `src/planner/plan.test.ts` add `describe('back batch 12 (018)')`: (a) across 200 plans over all routines, a person with no gear (`equipment: []`) gets no batch 12 version that needs a mat, chair, wall or strap; (b) without a mat, `chooseVersion` in `ROUTINES.weekend` gives `easier` for `kneeling-hip-reach` at every level and null for the other four mat exercises; (c) with a mat and the Back focus, Strength keeper plans across 60 days include `mcgill-curl-up` and `prone-y-t-raises` in the main part, and Calm morning plans include at least one batch 12 exercise. Pass `today` explicitly, as the 017 tests do.
- [X] T012 [US1] Render the five in both styles (quickstart "Figures") and look at every key pose. Fix coordinates until limbs keep their length, nothing is below the mat, and Doodle faces look the right way (set `nose` if not). If the T can't be read, make it a steps-only mention; if Open book can't be read, tell the owner and suggest dropping it. Don't add a top-down view.

**Checkpoint**: Story 1 works on its own.

---

## Phase 4: User Story 2 - Breaks from sitting, without getting on the floor (P2)

**Goal**: Five standing or seated exercises, with the hand's direction and the strap behind the body drawn.

**Independent Test**: Quickstart: figures of the five; Neck presses and Shoulder pass-through with Try it;
Desk breaks with Chair and Wall ticked; `npm test` counts 129 exercises.

### Fingertips

- [X] T013 [US2] In `src/exercises/types.ts` add `fi?: Point` to `Limbs` ("fingertips, only where the hand's direction matters; in every key pose of a figure or none, per side (018)"). In `src/figure/geometry.test.ts` add tests: `interpolatePose` blends `fi` when both poses have it, and the result has no `fi` when they don't.
- [X] T014 [US2] In `src/figure/geometry.ts` make `lerpLimbs` pass T013. In `src/figure/Figure.tsx` draw a short line, class `fm-hand`, from the wrist to `fi` together with that side's forearm, in both bodies: Classic in that arm's colour, Doodle in ink. In `src/figure/Figure.test.tsx`: one `.fm-hand` per side with `fi`, in both styles, and none without.

### Strap behind the body

- [X] T015 [US2] In `src/exercises/types.ts` add `at?: ('front' | 'back')[]` to `Props.strap` ("one per key pose, for a strap passed over the head; not with `foot` (018)"). In `src/figure/geometry.test.ts` add `describe('strapBehind (018)')`: with `['front', 'front', 'back', 'front']` it is false for transitions 0 and 3, true for 1 and 2; with a `'back'` first entry the last transition is true; without `at` it is always false.
- [X] T016 [US2] In `src/figure/geometry.ts` add `strapBehind(strap: NonNullable<Props['strap']>, transition: number): boolean`, true when either end of the transition is `'back'`, to pass T015. In `src/figure/Figure.tsx` draw the `.fm-strap` lines before the body when it is true, after it otherwise. In `src/figure/Figure.test.tsx`: with `at`, the strap comes before the body in the SVG at `still={2}` and after it at `still={0}`; without `at`, after it as today.

### The five exercises (one file each)

- [X] T017 [P] [US2] Create `src/exercises/data/chair-upper-back-stretch.ts`: "Upper-back stretch over a chair", side view. Start from `SIDE_SEATED` and `SIDE_CHAIR` in `src/exercises/build.ts`, hips further back on the seat so the back meets the chair back. Key poses: 0 sitting tall, hands behind the head, elbows forward; 1 upper back over the top of the chair back, elbows and eyes up (`ctrl` for the curve), hips and lower back still. `props.chair` in every version. `breath` in, out. E: smaller movement. H: arms long overhead in 1.
- [X] T018 [P] [US2] Create `src/exercises/data/neck-presses.ts`: "Neck presses", front view. Start from `FRONT_STANDING`. Four key poses with the head at exactly the same point: 0 right hand on the forehead; 1 both hands behind the head, elbows wide; 2 right hand on the right side of the head; 3 left hand on the left side. A free arm hangs by the side. Each arrow is short and points from the hand to the head, never along a head movement. `holdShare: 0.7` in every version, `repsNote: 'rounds'`. All versions share the figure; steps name the four directions, say the head does not move, and offer "or sit tall".
- [X] T019 [P] [US2] Create `src/exercises/data/forearm-stretch.ts`: "Forearm stretch", side view, per arm. Start from `SIDE_STANDING`. Key poses: 0 near arm long in front, fingers up, the far hand drawing them back; 1 same arm, fingers down, the far hand drawing them in. `N.fi` in both, about 10 from the wrist, up then down; no `fi` on the far side. `holdShare: 0.8`, no `breath`. E: near elbow bent. H: same poses, longer.
- [X] T020 [P] [US2] Create `src/exercises/data/leg-swings.ts`: "Leg swings", side view, per leg. Start from `heel-flicks.ts` and `SIDE_STANDING`, facing a wall at arm's length (`props.wall`), far hand on it. Key poses: 0 near leg a little forward (about 25°), foot clear of the wall; 1 near leg back (about 35°), torso still upright. `pace: 'flowing'`, no `holdShare`. `breath` in, out. E: smaller swings. H: bigger swing back, only the fingertips on the wall.
- [X] T021 [P] [US2] Create `src/exercises/data/shoulder-pass-through.ts`: "Shoulder pass-through", front view. Start from `FRONT_STANDING`. S: four key poses with a wide grip and long arms: 0 strap at the thighs; 1 overhead; 2 behind the hips, wrists as in 0; 3 overhead. `props.strap { hands: 'both', at: ['front', 'front', 'back', 'front'] }`. E: two key poses, 0 and 1, strap without `at`. H: the wrists a little closer. Overhead the strap must be clear of the head.

### Registration, rules and checks

- [X] T022 [US2] In `src/exercises/index.ts` append the five, in the order of T017–T021, after story 1's. In `src/exercises/exercises.test.ts`: the batch 12 count becomes 129 (ten new: five mobility, three strength, two stretching); add `forearm-stretch` to the Stretching list and `chair-upper-back-stretch`, `leg-swings` and `shoulder-pass-through` to the Mobility list; exactly seven of the ten have `focusFit(e, 'back')` above 0 (all but `neck-presses`, `forearm-stretch` and `leg-swings`).
- [X] T023 [US2] In `src/exercises/exercises.test.ts` extend `describe('figure additions (018)')`: `fi` is a valid point and is in every key pose of a figure or none, per side; `strap.at` has one entry per key pose and never comes with `foot`; from batch 12, a version draws `props.chair` or `props.seat` exactly when its equipment includes `chair`, and `props.wall` exactly when it includes `wall`; the head is at the same point in every key pose of `neck-presses`.
- [X] T024 [US2] In `src/planner/plan.test.ts` extend `describe('back batch 12 (018)')`: (a) with chair and wall, Desk break plans across 120 days include all four of `chair-upper-back-stretch`, `neck-presses`, `forearm-stretch` and `leg-swings`; (b) no Desk break includes `shoulder-pass-through`, even with a strap; (c) without a strap no plan has it. If (a) fails, look at why before changing the number of days. T010's missing-gear test and T011 (a) cover the new five as they are.
- [X] T025 [US2] Render the five in both styles and look at every key pose, using the quickstart list: neck head still, fingers up and down easy to tell apart, strap behind the hips in the third pose only, foot clear of the wall, the bend at the top of the chair back. Also render `cow-face-arms` and `goblet-squat`: they look as before.

**Checkpoint**: All ten exercises are in the Library.

---

## Phase 5: Polish

- [X] T026 [P] Update `AGENTS.md` "Adding exercises" (`fi`, `holdShare`, `strap.at`, chair and wall drawn when needed; link `specs/018-back-batch/contracts/figure-additions.md`) and `specs/002-exercise-library-player/data-model.md` (`Limbs.fi`, `FigureSpec.holdShare`, `Props.strap.at`).
- [X] T027 From PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format -- <changed files>`, `npm.cmd run format:check`, `npm.cmd run build`. If an existing planner, freshen or starter test fails because the library grew, check the behaviour before changing the test.
- [X] T028 Check in a real browser at 360 × 640 and tablet width, following the quickstart table.
- [X] T029 Give the owner the rendered figures, naming any that are hard to read, and the ten Take care notes. After their go-ahead: commit, push, open the pull request. Don't merge it.

---

## Dependencies & Execution Order

- **US1** (T001–T012): T001 → T002 → T003. T004–T008 after T002, in parallel. T009 after T003–T008; T010 and
  then T011 after T009 (same file); T012 after T009.
- **US2** (T013–T025): needs T002 (hold share), and T009 for the test block and registration comment.
  T013 → T014 → T015 → T016 (same files). T017 and T020 can start any time; T018 after T002; T019 after T002
  and T013; T021 after T015. T022 after T017–T021; T023 after T022; T024 after T022 and T011; T025 after T016
  and T022.
- **Polish** after US2: T026 any time then; T027 → T028 → T029.

## Parallel Example

```text
US1: T004 … T008 (one file each)
US2: T017 … T021 (one file each)
```

## Implementation Strategy

1. **MVP**: US1 can be merged on its own; run T026–T029 for its part then.
2. As planned: US1, then US2, one review and one pull request.
3. Draw the hardest first in each story (Open book and Prone Y and T raises; Shoulder pass-through), so a
   figure that can't work is known early.
