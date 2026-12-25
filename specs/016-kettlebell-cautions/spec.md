# Feature Specification: Kettlebell batch 9, Take care notes, strap and blocks

**Feature Branch**: `016-kettlebell-cautions`

**Created**: 2026-12-25

**Status**: Draft

**Input**: Owner request after a review of the library: more strength work, including kettlebell
exercises with a focus on the back, alongside yoga and stretching (intermediate yoga poses
welcome). Every exercise must say when to be careful. Equipment at home: one kettlebell (no pair),
a yoga strap and yoga blocks, no band.
Owner answers: exercises first, starter sets later; the kettlebell group comes first, the other
groups (back, yoga standing and strength, yoga hips and restorative, bones and legs) follow
as later batches.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Every exercise says when to take care (Priority: P1)

Today safety advice is scattered: a few exercises say "Stop if your shoulders pinch" inside a cue or
step, most say nothing. After this change every exercise has a short **Take care** note: who should
skip it, what to watch for, or how to make it safe (e.g. Kettlebell press: "Skip it if lifting your
arm overhead hurts your shoulder. Ribs down, no arching of the lower back."). A version may have its
own note when its risk differs (e.g. the row without a chair loads the lower back more). The note is
on the exercise page and in the player's How to.

**Why this priority**: The owner asked for it because it can't know each person's joint and back history,
and the new kettlebell moves are the first that need it badly. It applies to the whole library, so
it comes first.

**Independent Test**: Open any exercise in the Library: a Take care note is shown. Play it and open
How to: the same note is there. Open Chair dip, Shoulder rotations, Wall angels and Wrist warm-up:
their safety words are in the note, no longer repeated in the cues.

**Acceptance Scenarios**:

1. **Given** any exercise in the Library, **When** its page opens, **Then** a Take care note is shown,
   for the version currently selected.
2. **Given** an exercise playing in the player, **When** the person opens How to, **Then** the Take
   care note is shown with the cues and the range.
3. **Given** a version with its own note (e.g. the harder row), **When** that version is shown or
   played, **Then** its own note is shown instead of the exercise's.
4. **Given** Chair dip, Shoulder rotations, Wall angels or Wrist warm-up, **Then** the safety advice
   that was in their cues or steps is in the Take care note, and the cues keep only movement cues.
5. **Given** an exercise the person has never finished before (the same rule as the rating in 014),
   **When** it comes up in the player, **Then** its Take care note is shown without opening How to.
6. **Given** an exercise the person has finished before, **When** it comes up in the player, **Then**
   the Take care note is only behind How to, like the cues.

---

### User Story 2 - More kettlebell exercises, one bell (Priority: P1)

A regular kettlebell user can outgrow the seven kettlebell moves, and none of them has a harder version. After this
change ten new exercises use a single kettlebell: **Suitcase carry**, **Kickstand deadlift**,
**Single-leg deadlift**, **Half-kneeling press**, **Floor press**, **Goblet reverse lunge**,
**Kettlebell pullover**, **Around the world**, **Kettlebell windmill** and **Half get-up**. Each has
an animated figure with the bell in the hand or hands, steps, cues, a breathing line, a dose, a Take
care note and an easier version (a harder one where described below). Three are intermediate, so a
beginner's plan gives their easier version.

**Why this priority**: It was asked for: more loaded back, hip-hinge, grip and shoulder work
with the one bell at home.

**Independent Test**: With Kettlebell ticked in the Profile, open each new exercise in the Library and
play it with Try it; the bell is visible in every pose. With Kettlebell unticked, make many plans:
none of the new exercises appears.

**Acceptance Scenarios**:

1. **Given** the Library, **When** the owner searches "kettlebell", **Then** every kettlebell exercise
   is listed, including those whose name doesn't say kettlebell (Goblet squat, Suitcase carry…).
2. **Given** any new exercise, **When** its page opens, **Then** it shows an animated figure with the
   bell drawn in the holding hand(s) in every pose, steps, cues, breathing, a Take care note, and its
   versions.
3. **Given** a person without a kettlebell, **When** any plan is made, **Then** no new exercise
   appears in it.
4. **Given** a beginner, **When** a plan includes Single-leg deadlift, Kettlebell windmill or Half
   get-up, **Then** the easier version is used.
5. **Given** a Strength keeper plan for a person with a kettlebell, **Then** the new exercises can be
   chosen like the existing kettlebell ones, and the Back and Core focuses can draw on them.

---

### User Story 3 - Harder versions for the first seven kettlebell moves (Priority: P2)

Each existing kettlebell exercise gains a **harder** version, so a person who has the standard one
down can progress without leaving the exercise: Kettlebell row without the chair, single-arm swing,
pause goblet squat, suitcase deadlift (the bell at the side), half-kneeling halo, slow-lowering press
and hammer curl.

**Why this priority**: Useful once the standard versions feel easy; the new exercises in story 2
already give that person somewhere to go.

**Independent Test**: Open each of the seven: a Harder version is offered and plays with its own
figure. Make plans for an advanced profile: the harder versions are used, as for other exercises.

**Acceptance Scenarios**:

1. **Given** any of the seven, **When** its page opens, **Then** Easier, Standard and Harder are
   offered, and Harder shows its own figure, steps and dose.
2. **Given** an advanced profile, **When** a plan includes one of the seven, **Then** the harder
   version is used, as it already is for exercises that have one.
3. **Given** the harder Kettlebell row, **Then** it needs only the kettlebell (no chair), and its Take
   care note warns about the lower back.

---

### User Story 4 - Strap and blocks as equipment (Priority: P3)

There is a strap and blocks at home; the coming yoga batches use them. After this change the
Profile's equipment choices offer **Yoga strap** and **Yoga blocks**, off by default. An exercise or
version that needs one shows it wherever equipment is shown, and a plan uses it only for a person who
has it. No exercise needs them yet in this batch.

**Why this priority**: Groundwork for the next batches; nothing visible changes in plans until those
arrive.

**Independent Test**: In the Profile, tick and untick Yoga strap and Yoga blocks; the choice is saved.
In tests, a version that needs a strap is never planned for a person without one.

**Acceptance Scenarios**:

1. **Given** Setup or Profile, **When** the equipment choices are shown, **Then** Yoga strap and Yoga
   blocks are offered, off by default; defaults for new people stay Mat, Chair and Wall.
2. **Given** a version that needs a strap or a block, **When** a plan is made for a person without
   it, **Then** that version is not used (another version of the exercise, or another exercise).

---

### Edge Cases

- Plans already kept before this change are not changed; new exercises never appear in them, and an
  item there keeps its version.
- A saved set that holds an existing kettlebell exercise keeps its version; the new Harder version is
  only used if the person picks it or a new plan chooses it.
- A person who has a kettlebell but no mat: exercises that also need a mat (Floor press, Kettlebell
  pullover, Half get-up, Half-kneeling press) are not planned for them.
- Calm morning and Desk break offer none of the new exercises, by their own rules.
- The person's own reps, sets and seconds in a set (011) work on the new exercises.
- Take care notes are short: one or two sentences, readable on a phone without scrolling in How to.
- The Library lists 97 exercises; search, focus filter, starter sets and the review page include the
  new ones; the Kettlebell basics starter set is unchanged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every exercise MUST have a Take care note of one or two short sentences. A version MAY
  have its own note that replaces the exercise's when that version is shown or played.
- **FR-002**: The Take care note MUST be shown on the exercise page (for the selected version) and in
  the player's How to, labelled "Take care". In the player, for an exercise the person has never
  finished before (014's rule), the note MUST be shown without opening How to; afterwards it is only
  behind How to. Showing it MUST NOT make the player jump or hide the controls on a phone.
- **FR-003**: Safety advice now inside cues or steps (Chair dip, Shoulder rotations, Wall angels,
  Wrist warm-up) MUST move into their Take care notes; the cues keep only how to move.
- **FR-004**: The notes for all exercises, existing and new, MUST be reviewed by the owner before
  merge. They name when to skip, what to watch for, and how to make the move easier; they do not
  diagnose or replace medical advice.
- **FR-005**: The library MUST add ten exercises, appended after the existing ones as batch 9 so
  existing plans keep their variety. Each MUST meet the existing content rules (figure with labels
  and arrows, steps, cues, breathing, dose inside its range, body areas worked and loaded with the
  primary area first) and every version MUST need a kettlebell.
- **FR-006**: The new exercises MUST be set up as follows (technique · level · primary area ·
  equipment · versions):
  - Suitcase carry · strength · beginner · core · kettlebell · march in place, bell in one hand, timed
    per side; easier standing still holding the bell; harder marching with a pause on one foot.
    Take care: stay upright, don't lean toward the bell; put it down when the grip fades.
  - Kickstand deadlift · strength · beginner · glutes · kettlebell · back foot on its toes, per side;
    easier with a small hinge; harder with a slow lowering. Take care: flat back, hinge from the
    hips; light bell until the hinge feels natural.
  - Single-leg deadlift · strength · intermediate · hamstrings · kettlebell · bell in the hand
    opposite the standing leg, per side; easier with the free hand on a chair. Tag: balance. Take
    care: a wall or chair within reach; hips level.
  - Half-kneeling press · strength · beginner · shoulders · kettlebell, mat · per side; easier pressing
    to eye height. Take care: skip if overhead hurts the shoulder; ribs down; pad under the knee.
  - Floor press · strength · beginner · chest · kettlebell, mat · lying, one arm, per side; easier with
    both hands on the bell. Take care: roll to your side to pick the bell up and put it down; lower
    slowly; elbow about 45° from the body.
  - Goblet reverse lunge · strength · beginner · quads · kettlebell · step back, alternate legs; easier
    with the bell in one hand and the other on a chair; harder with a pause at the bottom. Take care:
    learn it without the bell first; short step; skip if the front knee hurts.
  - Kettlebell pullover · strength · beginner · upperBack · kettlebell, mat · lying, both hands on the
    horns; easier with a smaller range. Take care: light bell, firm grip; stop where the ribs start to
    lift.
  - Around the world · mobility · beginner · core · kettlebell · pass the bell around the waist, each
    direction; easier passing hand to hand in front. Take care: hips still, bell close to the body.
  - Kettlebell windmill · strength · intermediate · core · kettlebell · bell overhead, per side; easier
    with the bell in the low hand. Take care: learn it without the bell; eyes on the top hand; stop if
    the lower back or shoulder pinches.
  - Half get-up · strength · intermediate · shoulders · kettlebell, mat · from lying to the elbow to the
    hand, per side; easier to the elbow only. Take care: practise first with a shoe balanced on the
    fist; straight wrist, arm vertical, eyes on the bell.
- **FR-007**: The seven existing kettlebell exercises MUST each gain a harder version: Kettlebell row
  without the chair (needs only the kettlebell); Kettlebell swing with one arm; Goblet squat with a
  pause at the bottom; Kettlebell deadlift with the bell at one side (suitcase); Kettlebell halo
  half-kneeling (needs a mat); Kettlebell press with a slow lowering; Kettlebell curl as a hammer curl
  (one hand, per side). Each has its own figure, steps and dose.
- **FR-008**: Library search MUST match an exercise's equipment, so "kettlebell" finds every
  exercise that needs one.
- **FR-009**: Yoga strap and Yoga blocks MUST be equipment choices in Setup and Profile, off by
  default, with defaults for new and existing people unchanged.
- **FR-010**: The planner MUST NOT choose a version whose equipment (including strap or block) the
  person lacks; this already holds for every other equipment and MUST extend to the new choices.
- **FR-011**: Exercises above the person's level MUST use their easier version, as already done
  (012); harder versions MUST be chosen for advanced people, as already done.
- **FR-012**: The owner MUST be able to review every new figure, pose by pose, in both figure styles,
  before merge.
- **FR-013**: Everything added MUST work offline once the app has loaded.

### Key Entities

- **Exercise**: Gains ten entries and a Take care note on every exercise.
- **Version**: May carry its own Take care note; the seven kettlebell exercises gain a harder version.
- **Equipment**: Gains Yoga strap and Yoga blocks; the person's profile lists what they have.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the 97 exercises show a Take care note on their page and in How to.
- **SC-002**: The Library lists 97 exercises; each new one can be found by name and by searching
  "kettlebell", and played with Try it.
- **SC-003**: Across at least 200 plans for a person without a kettlebell, none contains a kettlebell
  exercise; for a person without a strap or blocks, none uses a version that needs them.
- **SC-004**: For a beginner, 100% of plans that include Single-leg deadlift, Kettlebell windmill or
  Half get-up use the easier version.
- **SC-005**: Plans for the same profile and day made before and after this change are identical when
  they include none of the new exercises and none of the seven kettlebell exercises.
- **SC-006**: In every pose of every new figure and harder version, the owner can see the bell and
  tell which hand holds it, in both styles.
- **SC-007**: The owner reviews all new figures and all Take care notes and approves them, or sends
  back a list of changes, before merge.

## Assumptions

- One kettlebell of a weight the person chooses; steps say "choose a weight you can control with good
  form" and the lighter-bell advice sits in the Take care note. No weight is asked for or stored.
- Every version of a kettlebell exercise needs the kettlebell (012's rule stays). A bodyweight
  single-leg deadlift, a bodyweight reverse lunge and the strap/block exercises are their own
  exercises in later batches.
- The Library has no equipment filter today; finding by equipment is done through search (FR-008).
- The Half get-up and Around the world are the hardest to draw; if a figure cannot show the move
  clearly in up to four key poses, the owner may drop that exercise at review rather than delay the
  batch.
- Take care notes are general guidance written for adults in general; they are not
  medical advice, and the app does not ask about conditions.
- Out of scope, planned as later batches: back group (hip flexor stretch, thread the needle,
  open book, upper-back extension over a chair, McGill curl-up, neck isometrics, prone Y and T, strap
  pass-through, leg swings, forearm stretch); yoga standing and strength (chair, crescent, warrior
  three, triangle, goddess, half moon, dancer, cobra, camel, dolphin, boat, half sun salutation);
  yoga hips and restorative with strap and blocks; bones and legs (heel drops, step-ups, lateral
  lunge, reverse lunge, bridge with block squeeze); new starter sets such as before and after a ride.
- The owner reviews figures and notes on a preview channel before merge, as for earlier batches.
