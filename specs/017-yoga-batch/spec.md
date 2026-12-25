# Feature Specification: Yoga batches 10 and 11, strap and blocks in use

**Feature Branch**: `017-yoga-batch`

**Created**: 2026-12-25

**Status**: Draft

**Input**: Owner request, following the library review behind 016: the yoga group comes next. New
yoga poses for standing and strength, and for hips and rest, using the yoga strap and yoga blocks
that became equipment choices in 016. Intermediate poses are welcome.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Standing and strength yoga (Priority: P1)

The library's yoga is mostly gentle and beginner level: only Tree pose and Warrior two
build standing strength or balance. After this change twelve more poses build strength, balance and mobility: **Chair
pose**, **Crescent lunge**, **Warrior three**, **Triangle**, **Goddess**, **Half moon**, **Dancer**,
**Cobra**, **Camel**, **Dolphin**, **Boat** and **Half sun salutation**. Each has an animated figure,
steps, cues, a breathing line, a dose, a Take care note, and an easier and a harder version where
listed. Five are intermediate, so a beginner's plan gives their easier version.

**Why this priority**: It fills the biggest gap: yoga that builds strength, and a step up for people
who find the current poses easy. Most of these poses need no gear, so everyone gets them.

**Independent Test**: Open each new pose in the Library and play it with Try it. Make plans for a
beginner and an intermediate profile that like yoga: the new poses appear, in the right version.

**Acceptance Scenarios**:

1. **Given** the Library, **When** the person searches by name or filters by a focus, **Then** the
   twelve poses are found under the areas they work.
2. **Given** a beginner, **When** a plan includes Warrior three, Half moon, Dancer, Camel or Boat,
   **Then** the easier version is used.
3. **Given** a person who likes yoga, **When** Strength keeper or Weekend longer plans are made,
   **Then** the new poses can be chosen for the main part.
4. **Given** Half sun salutation is playing, **Then** the figure moves through its poses in order,
   with the breath shown for each move.
5. **Given** a pose drawn with a block, **Then** the block is visible in every key pose, under the
   hand or beside the foot that uses it, in both figure styles.

---

### User Story 2 - Hips and restful yoga with strap and blocks (Priority: P2)

Ten poses open the hips and shoulders and help the person wind down: **Lying hamstring stretch**,
**Pigeon**, **Garland squat**, **Cow-face arms**, **Supported fish**, **Supported bridge**,
**Reclined bound angle**, **Legs up the wall**, **Happy baby** and **Body-scan relaxation**. The strap
or blocks are drawn where the pose uses them. Pigeon is intermediate.

**Why this priority**: The first poses that use the strap and blocks, and the library's first true
restful poses. They matter less for strength than story 1, and depend on nothing in it except the
drawn block.

**Independent Test**: With Yoga strap and Yoga blocks ticked in the Profile, open and play each pose:
the gear is visible. With both unticked, make many plans: no version that needs them appears, while
Legs up the wall, Happy baby and Body-scan relaxation still can.

**Acceptance Scenarios**:

1. **Given** the Library, **When** the person searches "strap" or "blocks", **Then** every exercise
   with a version that needs that gear is listed.
2. **Given** a person without a strap, **When** any plan is made, **Then** Lying hamstring stretch and
   Cow-face arms do not appear in it.
3. **Given** a person with blocks, **When** a plan with a cool-down is made, **Then** the restful block
   poses can be chosen for it.
4. **Given** a restful pose is playing, **Then** the figure settles into the pose and stays there, and
   the time shown is the pose's hold.

---

### User Story 3 - Blocks and strap with poses already in the library (Priority: P3)

Some existing poses are more comfortable with gear: hands on blocks in Forward fold and Low lunge,
forehead on a block in Child's pose, blocks under the knees in Butterfly, a strap round the foot in
Hamstring stretch. The same goes for the new Triangle and Crescent lunge (a hand, or both, on blocks).
A person who has the gear learns how to use it there; nothing changes for a person who doesn't.

How to gains a **With blocks** or **With a strap** line on these poses. It says what to do with the gear
and what changes, e.g. Forward fold: "With blocks: rest your hands on them. The floor comes closer, so
your back stays long and your knees can bend less." The figure and the versions stay as they are.

**Why this priority**: A comfort improvement on poses that already work without gear.

**Independent Test**: With Yoga blocks ticked, open Forward fold, then play it and open How to: the With
blocks line is in both places. Untick them: it is in neither.

**Acceptance Scenarios**:

1. **Given** a person with the gear, **When** they open one of these poses in the Library or open How to
   in the player, **Then** a With blocks or With a strap line says what to do and what changes.
2. **Given** a person without the gear, **Then** these poses look and are planned exactly as today.

---

### Edge Cases

- A person must never be given a harder version of a new pose because they lack gear: they get an
  easier version or the pose is left out (FR-006).
- Legs up the wall and the longer restful poses in a short session: a pose too long for the time left is
  not chosen, by the existing rules.
- Body-scan relaxation ends a Calm morning when it is in the plan, by the existing rule that a calm session
  ends on a breathing exercise. In other routines it can come anywhere in the cool-down; the person can
  reorder a saved set.
- Desk break offers no pose that needs a mat, strap or blocks, by its own rules; Calm morning only
  offers the gentle ones.
- Plans already kept and saved sets do not change.
- The person's own reps, sets and seconds in a set (011) work on the new poses.
- Unticking the strap or blocks later: a kept plan with a pose that needs them is repaired as for any
  other equipment.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The library MUST add 22 yoga exercises, appended after the existing ones so existing plans
  keep their variety: batch 10 (story 1, twelve) and batch 11 (story 2, ten). Each MUST meet the
  existing content rules, including a Take care note (016), the primary area first, and no safety
  wording in steps or cues.
- **FR-002**: Batch 10 MUST be set up as follows. All are held poses except Cobra and Half sun
  salutation, which repeat.

  | Pose | Level | Primary area | Needs | Easier | Harder | Take care |
  |---|---|---|---|---|---|---|
  | Chair pose | beginner | quads | none | shallow sit, hands on thighs | arms overhead, deeper | Sit back so the knees stay behind the toes; go shallower if they ache |
  | Crescent lunge | beginner | quads | none | shorter stance, hands on the hips | arms overhead, longer hold | Shorten the stance if the front knee aches |
  | Warrior three | intermediate | glutes | none | back toes on the floor, hands on hips | arms reaching forward | A wall or chair within reach; hips level |
  | Triangle | beginner | hamstrings | none | hand high on the leg, short stance | hand lower, longer hold | Front knee soft; look down if the neck strains |
  | Goddess | beginner | quads | none | shallow bend, hands on thighs | arms up, deeper | Knees point the same way as the toes |
  | Half moon | intermediate | hips | blocks, wall | back against the wall | top arm up, longer hold | Learn it against a wall; look down to balance |
  | Dancer | intermediate | quads | wall | small lean, hand on the wall | lean further, fingertips on the wall | Wall nearby; don't force the back bend; skip if the knee hurts |
  | Cobra | beginner | upper back | mat | small lift | hands hover at the top | Elbows bent, stay low; back off if the lower back pinches |
  | Camel | intermediate | chest | mat, blocks | hands on the lower back, no blocks | hands to the heels, no blocks | Come up slowly; skip it with a neck or back injury |
  | Dolphin | beginner | shoulders | mat | knees well bent, short hold | legs longer, longer hold | Skip head-down poses with glaucoma or uncontrolled high blood pressure |
  | Boat | intermediate | core | mat | hands behind the thighs, toes down | legs straight | Long back; skip it if the lower back hurts |
  | Half sun salutation | beginner | hamstrings | none | knees bent, hands to thighs | slower, with a held half lift | Rise slowly; pause if you feel lightheaded |

- **FR-003**: Batch 11 MUST be set up as follows. All are held poses.

  | Pose | Level | Primary area | Needs | Easier | Harder | Take care |
  |---|---|---|---|---|---|---|
  | Lying hamstring stretch | beginner | hamstrings | mat, strap | other knee bent | leg closer, longer hold | Knee soft; ease off if you feel it behind the knee |
  | Pigeon | intermediate | hips | mat, blocks | hips higher on two blocks | fold forward, blocks | Skip it if the front knee hurts; use Figure four stretch instead |
  | Garland squat | beginner | hips | blocks | higher seat on two stacked blocks | lower seat | Heels on a folded mat if they lift; skip it if the knees hurt |
  | Cow-face arms | beginner | shoulders | strap | hands far apart on the strap | hands closer | The hands don't need to meet; skip it with a sore shoulder |
  | Supported fish | beginner | chest | mat, blocks | lowest block height | none | Head supported, never hanging; roll to the side to come out |
  | Supported bridge | beginner | hips | mat, blocks | lowest block height | one leg long | Block under the flat bone at the base of the spine, not the lower back |
  | Reclined bound angle | beginner | hips | mat, blocks | feet further away, higher blocks | none | Knees supported so the groin doesn't strain |
  | Legs up the wall | beginner | hamstrings | mat, wall | calves on a chair seat | legs wide | Bend the knees if the legs tingle; skip it with glaucoma or uncontrolled high blood pressure |
  | Happy baby | beginner | hips | mat | hold behind the thighs | legs straighter | Head stays down; hold the shins if the feet are out of reach |
  | Body-scan relaxation | beginner | lower back | mat | knees bent, feet down | none | A pillow under the knees if the lower back is tight; roll to the side to get up |

- **FR-004**: The figure MUST show the yoga blocks and the strap: a block on the floor or under the
  body part it supports, and a strap between the hands or from the hands round the foot. They MUST be
  visible and look like what they are in every key pose that uses them, in both figure styles.
- **FR-005**: The restful poses (Supported fish, Supported bridge, Reclined bound angle, Legs up the
  wall, Happy baby, Body-scan relaxation) MUST be gentle, belong to the cool-down, and have a target
  between 45 seconds and 2 minutes, with a recommended range up to 3 minutes, or 5 for Body-scan
  relaxation and Legs up the wall.
- **FR-006**: Missing gear of any kind (strap, blocks, wall, chair or mat) MUST never lead a plan to a
  harder version of a new pose than the same person would get with that gear: the plan gives an easier
  version or leaves the pose out.
- **FR-007**: Forward fold, Low lunge, Child's pose, Butterfly, Triangle and Crescent lunge MUST have a
  With blocks line, and Hamstring stretch a With a strap line. The line MUST say what to do with the gear
  and what changes in the pose (what gets easier, or what the person will feel), in one or two short
  sentences. It MUST be shown in How to, on the exercise page and in the player, only to a person who has
  the gear, and MUST be true for every version it is shown with. These poses MUST NOT require the gear,
  and their versions, figures and doses MUST NOT change because of it.
- **FR-008**: Library search MUST find the new poses by name and by gear ("strap", "blocks"), as it
  does for the kettlebell.
- **FR-009**: The owner MUST be able to review every new figure, pose by pose, in both figure styles,
  before merge.
- **FR-010**: Everything added MUST work offline once the app has loaded.

### Key Entities

- **Exercise**: Gains 22 entries, all yoga.
- **With blocks / With a strap line**: Optional on an exercise: which gear, and what changes with it.
- **Figure**: Can include yoga blocks (one or two) and a strap.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The Library lists 119 exercises (109 after batch 10 alone); each new pose can be found by
  name and played with Try it, and shows its Take care note.
- **SC-002**: Across at least 200 plans for a person without a strap or blocks, none uses a version that
  needs them, and none uses a harder version than the same person's plan would with them.
- **SC-003**: For a beginner, 100% of plans that include one of the six intermediate poses use its easier
  version.
- **SC-004**: For a person who likes yoga and has Mat, Chair and Wall only, at least 14 of the 22 poses
  are available in some version.
- **SC-005**: In every key pose that uses gear, the owner can point to the block or strap and say what
  it supports, in both styles.
- **SC-006**: With the gear ticked, all seven poses of FR-007 show their line for the standard version on the exercise page and in
  the player's How to; with it unticked, none does.
- **SC-007**: Existing kept plans and saved sets are unchanged after the update.

## Assumptions

- "The yoga group" means both yoga lists from the library review. They are two batches in one spec;
  each story can be merged on its own, so batch 10 can go live before batch 11 is drawn.
- "Yoga blocks" means a pair, as in the Profile's choice; a pose may use one or both.
- Supported fish and the other block poses are not offered with a cushion instead; steps may mention one.
- Holds are seconds, not breaths, as in the rest of the library.
- Body-scan relaxation is a quiet pose with written steps; there is no spoken guidance.
- If a pose can't be shown clearly in up to four key poses (Half moon, Cow-face arms and Pigeon are the
  hardest), the owner may drop it at review rather than delay its batch.
- Take care notes are general guidance, not medical advice; the app does not ask about conditions.
- Out of scope, planned as later batches: the back group, bones and legs, and new starter sets. Flows
  (poses chained with no rest) are a separate feature; Half sun salutation is one exercise.
