# Feature Specification: Back batch 12, hips, back and upper body

**Feature Branch**: `018-back-batch`

**Created**: 2026-12-25

**Status**: Draft

**Input**: Owner request, following the library review behind 016: the back group comes after yoga.
Ten new exercises for hips, back and upper body, for people who sit for long hours.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Back, core and hips on the mat (Priority: P1)

The library has few ways to turn the upper back, and little that strengthens the trunk without bending
the back. After this change five more exercises do that on the mat: **Kneeling hip stretch with a
reach**, **Thread the needle**, **Open book**, **McGill curl-up** and **Prone Y and T raises**. Each
has an animated figure, steps, cues, a breathing line, a dose, a Take care note, and an easier and a
harder version.

**Why this priority**: These are the core of the group: back strength, upper-back turning and the
front of the hips, which tighten with long sitting.

**Independent Test**: Open each of the five in the Library and play it with Try it. Make Strength keeper
and Calm morning plans with the Back focus: the new exercises can appear.

**Acceptance Scenarios**:

1. **Given** the Library, **When** the person searches by name or filters by the Back focus, **Then**
   the new exercises are found under the areas they work.
2. **Given** a person with a mat, **When** Strength keeper plans are made, **Then** McGill curl-up and
   Prone Y and T raises can be chosen for the main part.
3. **Given** a person without a mat, **When** any plan is made, **Then** only a version that needs no
   mat appears, or the exercise is left out.
4. **Given** one of these plays for the first time, **Then** How to opens with the Take care note first,
   as for every exercise.

---

### User Story 2 - Breaks from sitting, without getting on the floor (Priority: P2)

Five exercises can be done standing or on a chair: **Upper-back stretch over a chair**, **Neck
presses**, **Forearm stretch**, **Leg swings** and **Shoulder pass-through** with the yoga strap.

**Why this priority**: They reach the neck, wrists, hips and shoulders in a short break, in clothes
and places where the floor is not an option. They depend on nothing in story 1.

**Independent Test**: With Chair and Wall ticked in the Profile, make many Desk break plans: Upper-back
stretch over a chair, Neck presses, Forearm stretch and Leg swings all appear over time. Tick Yoga
strap and play Shoulder pass-through: the strap is visible between the hands.

**Acceptance Scenarios**:

1. **Given** a Desk break plan, **Then** it can include the standing and seated exercises whose gear is
   none, chair or wall.
2. **Given** a person without a strap, **When** any plan is made, **Then** Shoulder pass-through does
   not appear in it.
3. **Given** a person without a chair or wall, **When** any plan is made, **Then** no version that needs
   them appears.
4. **Given** Neck presses is playing, **Then** the figure shows where the hand presses, and the steps
   make clear that the head does not move.

---

### Edge Cases

- A person must never be given a harder version because they lack gear: they get an easier version or
  the exercise is left out (FR-004).
- Desk break offers nothing that needs a mat or strap, by its own rules.
- Exercises done one side at a time (turns, leg swings, forearms) do both sides, as the player does
  today.
- Neck presses involve no movement: the figure and its captions must not suggest the head moves.
- The Kneeling hip stretch with a reach is close to Low lunge hip stretch. It must read as a different
  exercise: it moves with the breath and reaches one arm, where Low lunge is held.
- Plans already kept and saved sets do not change.
- The person's own reps, sets and seconds in a set (011) work on the new exercises.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The library MUST add ten exercises as batch 12, appended after the existing ones so
  existing plans keep their variety. Each MUST meet the existing content rules, including a Take care
  note (016), the primary area first, and no safety wording in steps or cues.
- **FR-002**: The ten MUST be set up as follows. All are beginner level.

  | Exercise | Kind | Moves or holds | Position | Primary area | Needs | Easier | Harder |
  |---|---|---|---|---|---|---|---|
  | Kneeling hip stretch with a reach | mobility | repeats, one side then the other | kneeling | hips | mat | standing in a long stance, no mat | pause at the top of each reach |
  | Thread the needle | stretching | holds, each side | kneeling | upper back | mat | arm slides only a little way | other arm reaches forward, longer hold |
  | Open book | mobility | repeats, each side | lying | upper back | mat | arm opens halfway | pause and breathe with the arm open |
  | McGill curl-up | strength | repeats | lying | core | mat | lift the head only | longer holds |
  | Prone Y and T raises | strength | repeats | lying | upper back | mat | arms only, forehead resting | hold each lift |
  | Upper-back stretch over a chair | mobility | repeats | seated | upper back | chair | small movement | arms reach overhead |
  | Neck presses | strength | repeats a round of presses | standing (or sitting tall) | neck | none | lighter, shorter presses | longer presses |
  | Forearm stretch | stretching | repeats, fingers up then fingers down, each arm | standing | wrists | none | elbow bent | longer in each stretch |
  | Leg swings | mobility | repeats, each leg | standing | hips | wall | small swings | bigger swings, fingertips on the wall |
  | Shoulder pass-through | mobility | repeats | standing | shoulders | strap | only up to overhead and back | hands a little closer |

- **FR-003**: Each exercise MUST carry this Take care note, or one the owner prefers at review:

  | Exercise | Take care |
  |---|---|
  | Kneeling hip stretch with a reach | Pad under the back knee. Tuck your tailbone rather than leaning forward, and lower the arm if your lower back arches. |
  | Thread the needle | Pad your knees. Turn only as far as feels easy, and keep your weight off your head and neck. |
  | Open book | Keep your knees stacked and turn only as far as is comfortable. Stop if your shoulder or back hurts. |
  | McGill curl-up | Lift only a little, with your neck long. Stop if pain spreads into your leg. |
  | Prone Y and T raises | Keep your neck long and eyes on the mat. Make the lifts small, and rest if your lower back pinches. |
  | Upper-back stretch over a chair | Use a steady chair that can’t roll. Bend at the top of the chair back, never in your lower back. |
  | Neck presses | Press gently, with about a third of your strength. Stop if you feel dizzy or your arms tingle. |
  | Forearm stretch | Pull gently. Ease off if you feel tingling or pain in your wrist or elbow. |
  | Leg swings | Hold the wall and keep the swing controlled, not flung. Make it smaller if your hip or back complains. |
  | Shoulder pass-through | Start with a wide grip. Widen it if your shoulders pinch, and never force your arms further back. |

- **FR-004**: Missing gear of any kind (mat, chair, wall or strap) MUST never lead a plan to a harder
  version of a new exercise than the same person would get with that gear.
- **FR-005**: Each version MUST state the position it is really done in (standing, seated, kneeling or
  lying), including where it differs from the standard version.
- **FR-006**: The chair, the wall and the strap MUST be visible in every key pose that uses them, in
  both figure styles.
- **FR-007**: Library search MUST find the new exercises by name, and Shoulder pass-through by "strap".
- **FR-008**: The owner MUST be able to review every new figure, pose by pose, in both figure styles,
  before merge.
- **FR-009**: Everything added MUST work offline once the app has loaded.

### Key Entities

- **Exercise**: Gains ten entries: five mobility, three strength and two stretching.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The Library lists 129 exercises; each new one can be found by name, played with Try it,
  and shows its Take care note.
- **SC-002**: Across at least 200 plans for a person with no mat, chair, wall or strap, none uses a
  version that needs them, and none uses a harder version than the same person's plan would with them.
- **SC-003**: For a person with Chair and Wall, all four Desk break exercises of story 2 appear across
  repeated Desk break plans.
- **SC-004**: With the Back focus, at least five of the ten are offered as suiting it.
- **SC-005**: In every key pose, the owner can tell what the body is doing and, where gear is used, what
  it supports, in both styles.
- **SC-006**: Existing kept plans and saved sets are unchanged after the update.

## Assumptions

- One batch of ten. The two stories can be merged together or one after the other.
- "Kneeling hip stretch with a reach" moves in and out with the breath and reaches one arm up, so it is
  not a second copy of Low lunge hip stretch, whose harder version already holds both arms overhead.
- Forearm stretch is one exercise that does both directions, not two exercises.
- Open book, Thread the needle and the T of the Y and T raises move toward or away from the viewer and
  are the hardest to draw. If one can't be shown clearly, the owner may drop it, or the T may be told in
  the steps only, rather than delay the batch.
- Neck presses show at least the presses a single view can show clearly; the steps name all four
  directions.
- Take care notes are general guidance, not medical advice; the app does not ask about conditions.
- Out of scope, each a later feature with its own spec: planning by position (for example standing
  only), and combining two exercises into one timed exercise. FR-005 keeps positions accurate so the
  first of these can rely on them.
- Also out of scope: bones and legs, and new starter sets.
