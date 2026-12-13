# Feature Specification: Strength batch 8

**Feature Branch**: `012-strength-batch`

**Created**: 2026-12-12

**Status**: Draft

**Input**: Owner request: add push-ups and something with a kettlebell, review which areas the
library is missing, and suggest more. Owner answers: wall squats are already covered by the Wall
sit; the push-up's standard version is the full push-up (on the knees is the easier one); add the
kettlebell deadlift, goblet squat, one-arm row, halo, overhead press and two-hand swing; add plank,
side plank, wrist warm-up, chair dip and kettlebell curl as well. Focus sets (legs, core, back…)
are a separate feature (013) and not part of this one.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Floor strength for core, chest and arms (Priority: P1)

The library has only two strength moves for the core (Bird dog, Dead bug), one chest move (Wall
push-up), and nothing that trains the arms or loads the wrists on purpose. After this change the
owner finds five new exercises with no equipment beyond a mat or a chair: **Push-up**, **Plank**,
**Side plank**, **Chair dip** and a **Wrist warm-up**. Each has an animated figure, steps, cues, a
dose with a recommended range, and easier and harder versions. Push-up is a full push-up from the
toes, so on a beginner's profile the plan uses its easier, on-the-knees version.

**Why this priority**: These need no new equipment, fill the biggest gaps (core, chest, arms,
wrists) and work in plans straight away.

**Independent Test**: Open each exercise in the Library and play it with Try it. Add them to a set
and play the set. Make a Strength keeper plan: the new moves can appear, and a person with a
shoulder or wrist set to Avoid never gets the ones that load it.

**Acceptance Scenarios**:

1. **Given** the Library, **When** the owner searches "plank", "push", "dip" or "wrist", **Then** the
   matching new exercises are listed with their technique and body areas.
2. **Given** any of the five exercises, **When** its page opens, **Then** it shows an animated
   figure, how-to steps, cues, a breathing line, and an easier and a harder version.
3. **Given** the Wrist warm-up, **When** a plan is made, **Then** it is offered as a warm-up and not
   as the main part of a session.
4. **Given** a person with wrists or shoulders set to Avoid, **When** a plan is made, **Then** no
   exercise that loads that area appears (Push-up, Plank, Side plank, Chair dip load them).
5. **Given** a person with shoulders set to Go easy, **When** a plan includes one of these, **Then**
   its easier version is used.

---

### User Story 2 - Kettlebell exercises, only for people who have one (Priority: P1)

The owner has a kettlebell at home. In the Profile, under equipment, a new choice **Kettlebell**
sits beside Mat, Chair, Wall and Band. Once ticked, seven kettlebell exercises can appear in plans,
and sets: **Kettlebell deadlift**, **Goblet squat**,
**Kettlebell row** (one arm, hand on a chair), **Kettlebell halo**, **Kettlebell press** (one
arm), **Kettlebell curl** and **Kettlebell swing** (two hands). The animated figure shows the
kettlebell in the hands, so it is clear where it is held and how it moves.

**Why this priority**: It is the second thing the owner asked for, and it adds the first pulling,
hip-hinge, loaded squat and shoulder-strength moves.

**Independent Test**: With Kettlebell unticked, make several plans: no kettlebell exercise appears.
Tick Kettlebell: kettlebell exercises can appear. Open each one and watch the figure: the bell is
visible in the hand or hands in every pose.

**Acceptance Scenarios**:

1. **Given** the Profile, **When** the owner opens the equipment choices, **Then** Kettlebell is
   offered, off by default, and the defaults for new people stay Mat, Chair and Wall.
2. **Given** Kettlebell is not ticked, **When** any plan is made, **Then** it contains no kettlebell
   exercise. A set that already holds one keeps it and plays normally.
3. **Given** Kettlebell is ticked, **When** a Strength keeper plan is made, **Then** kettlebell
   exercises can be chosen like any other strength exercise.
4. **Given** any kettlebell exercise, **When** its figure plays, **Then** the kettlebell is drawn
   in the hand or hands that hold it in every pose, in both figure styles.
5. **Given** the exercise page of a kettlebell exercise, **Then** it names Kettlebell as the
   equipment, and exercises that also use a chair name both.
6. **Given** a person with a kettlebell, **When** the exercise has an easier version (bell raised on
   a step for the deadlift, squatting to a chair for the goblet squat, seated press, small hikes for
   the swing), **Then** that version is offered and works without extra equipment beyond what the
   page names.

---

### User Story 3 - Plans respect an exercise's level (Priority: P2)

Push-up and Kettlebell swing are not beginner moves. Today the planner ignores an exercise's level,
so a beginner could be given the full push-up. After this change, when an exercise is above the
person's level, the plan uses its easier version: the beginner gets knee push-ups and small swings;
an intermediate or advanced person gets the standard one. Exercises at or below the person's level
behave exactly as before.

**Why this priority**: Without it the new harder exercises would be wrong for the people the app is
built for. It does not change any existing exercise, because all 75 are beginner level.

**Independent Test**: Make plans for a beginner profile and an intermediate profile including Push-up
and Kettlebell swing: the beginner's items use the easier version, the intermediate's use standard.
Plans without these exercises are identical to before this change.

**Acceptance Scenarios**:

1. **Given** a beginner profile, **When** a plan includes Push-up or Kettlebell swing, **Then** the
   item uses the easier version and its dose is shown for that version.
2. **Given** an intermediate or advanced profile, **When** a plan includes Push-up, **Then** the
   standard (advanced: harder) version is used.
3. **Given** an exercise with no easier version above the person's level, **Then** it is still
   offered, using the standard version.
4. **Given** a person with the same profile and day as before this change, **When** a plan with only
   beginner-level exercises is made, **Then** the plan is the same as it would have been.

---

### Edge Cases

- A person who ticks Kettlebell and chooses Calm morning or Desk break: no kettlebell exercise
  appears (Calm allows only gentle moves; Desk break allows only chair, wall or no equipment). All
  kettlebell exercises are moderate intensity.
- A person with kettlebell but no chair: the Kettlebell row is not offered (it needs both).
- Plans already kept before this change are not changed; exercises added later never appear in them.
- The person's own reps, sets and seconds in a set (011) work on the new exercises like any other.
- The Library shows 87 exercises after this change; search, filters and the review page include the
  new ones.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The library MUST add twelve exercises: Push-up, Plank, Side plank, Wrist warm-up, Chair
  dip, Kettlebell deadlift, Goblet squat, Kettlebell row, Kettlebell halo, Kettlebell press,
  Kettlebell curl and Kettlebell swing.
- **FR-002**: Each new exercise MUST meet the same content rules as the existing ones: animated
  figure with a label and arrows per movement, how-to steps, cues, a breathing line, a dose with a
  recommended range, and the body areas it works and loads. Each MUST have an easier version, and a
  harder version where one is described below.
- **FR-003**: The exercises MUST be set up as follows (technique · level · equipment · versions):
  - Push-up · strength · intermediate · mat · easier on the knees, standard from the toes, harder
    with a 3 second lowering.
  - Plank · strength · beginner · mat · timed on the forearms; easier with knees down; harder with
    alternate foot lifts.
  - Side plank · strength · beginner · mat · per side; easier from the knees.
  - Wrist warm-up · mobility · beginner · mat · kneeling wrist rocks; easier standing with hands on
    a wall (or the edge of a counter); offered as a warm-up.
  - Chair dip · strength · beginner · chair · easier with knees bent and a small range.
  - Kettlebell deadlift · strength · beginner · kettlebell · easier with the bell raised on a step.
  - Goblet squat · strength · beginner · kettlebell · easier squatting to a chair.
  - Kettlebell row · strength · beginner · kettlebell and chair · one arm, hand on the chair, per
    side.
  - Kettlebell halo · mobility · beginner · kettlebell · circles the bell around the head, in each
    direction.
  - Kettlebell press · strength · beginner · kettlebell · one arm, per side; easier seated.
  - Kettlebell curl · strength · beginner · kettlebell · two hands on the horns.
  - Kettlebell swing · strength · intermediate · kettlebell · two hands; moderate intensity; easier
    with small hikes.
- **FR-004**: Kettlebell MUST be an equipment choice in the Profile (setup and edit), labelled
  "Kettlebell", off by default. New and existing people's defaults stay Mat, Chair and Wall.
- **FR-005**: The planner MUST NOT choose an exercise version whose equipment the person lacks; every
  version of every kettlebell exercise MUST require a kettlebell, so none appears without it.
- **FR-006**: The exercise page and the Library MUST show Kettlebell as equipment wherever equipment
  is shown, using the same wording as the Profile.
- **FR-007**: The figure MUST be able to show a kettlebell held in one hand, or in both hands, that
  follows the hands through every pose, in both figure styles, the thumbnails and the pose strip.
- **FR-008**: The planner MUST prefer an exercise's easier version when the exercise's level is above
  the person's level (the same way it already does for "go easy" areas). Exercises at or below the
  person's level, and all plans without the new exercises, MUST behave as before.
- **FR-009**: The Wrist warm-up MUST be offered as a warm-up. The new strength exercises MUST be
  offered as the main part.
- **FR-010**: Every exercise that loads a body area (wrists, shoulders, knees, lower back, hips)
  MUST list it, so Avoid and Go easy settings are respected.
- **FR-011**: The owner MUST be able to review every new figure, pose by pose, before the feature is
  merged.
- **FR-012**: Everything added MUST work offline once the app has loaded, like the rest of the
  library.

### Key Entities

- **Exercise**: Gains twelve entries. An exercise already has a level; it now affects which version
  a plan uses.
- **Equipment**: Gains Kettlebell. The person's profile lists the equipment they have.
- **Figure**: Can show a kettlebell in the hand or hands.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Library lists 87 exercises, and each of the twelve can be found by name and played
  with Try it.
- **SC-002**: Across at least 200 plans for a person without a kettlebell, none contains a kettlebell
  exercise; across at least 200 Strength keeper plans for a person with one, at least 20% contain one.
- **SC-003**: For a beginner profile, 100% of plans that include Push-up or Kettlebell swing use the
  easier version; for an intermediate profile, none do.
- **SC-004**: Plans for the same profile and day made before and after this change are identical
  when they do not include the new exercises.
- **SC-005**: In every pose of every kettlebell exercise, the owner can see the kettlebell and tell
  which hand or hands hold it (checked on rendered figures, in both styles).
- **SC-006**: The owner reviews all twelve figures and approves them, or sends back a list of
  changes, before merge.

## Assumptions

- Only the Library's own exercise levels are used: all existing exercises are beginner, so nothing
  already in the app changes.
- A kettlebell is one bell of a weight the person chooses; the app does not ask for or recommend a
  weight beyond a line in the steps ("choose a weight you can lift with good form").
- Figures use the existing side or front views with the existing look; the kettlebell is a simple
  round shape with a handle.
- Calm morning and Desk break routines do not offer the kettlebell exercises because of their own
  rules (intensity, equipment); no routine is changed.
- Focus sets (legs, core, back…), band exercises, Open book, reverse lunge and step-ups are out of
  scope here; focus sets are feature 013.
- The owner reviews figures on a preview channel before merge, as for earlier batches.
