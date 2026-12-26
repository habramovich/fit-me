# Feature Specification: A better order of exercises

**Feature Branch**: `022-exercise-order`

**Created**: 2026-12-26

**Status**: Draft

**Input**: Owner request: "I don't feel the current suggestions have good recommendations for sequence
of exercises: cool-down sometimes suggest cardio, main set can jump between 1 on the wall, 1 on the
mat and then back to the wall, when grouping to mini-sets makes sense, same for jumping between cardio
and stretching."

**Owner's answers** (2026-12-26): a mini-set is a block of exercises in the same place, each done once
through with its sets, with no rounds. Which place comes first varies by day. Cardio in the main part
of other session types is one block, not first, after 1–3 other exercises. Cardio in the warm-up is
fine, except in a Calm morning. Cardio in the cool-down has come from Swap, Try something new and
Reshuffle; a Cool-down pick on a cardio exercise is ignored.

## What happens today

Measured on 200 simulated days per session type, with all equipment:

- Exercises appear in the order the planner picked them. The main part of a 30-minute Strength keeper
  changes place 5.5 times on average, where about 2 would do. In 198 of 200 plans it returns to a
  place it had already left.
- In 142 of 200 30-minute Desk breaks, cardio is split up by other exercises.
- Swap can put any exercise in the cool-down, cardio included. Try something new does so now and
  then. A new or reshuffled plan does it when a cardio exercise has Cool-down among the parts the
  person picked for it, or when a focus with little equipment runs short of cool-down exercises.

## The four places

Each exercise in a plan belongs to one place, decided by the version the person will do. The first row
that matches counts:

| Place | What belongs there |
|---|---|
| Mat | Kneeling, lying or sitting on the floor, also with the legs up a wall |
| Wall | Any other exercise that needs a wall |
| Chair | Any other exercise that needs a chair, seated or holding on to it |
| Standing | Everything else |

These are finer than the Position choice on Today (019), where standing at a wall counts as standing.
That choice doesn't change.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The main part goes place by place (Priority: P1)

The owner plans a 30-minute Strength keeper. The main part starts with three mat exercises, then two
at the wall, then four standing. They set up each place once. Two of the standing exercises are
stretches, and those come last in their block. The next day's plan starts with the standing ones.

**Why this priority**: it happens in almost every longer session, and it is the main complaint.

**Independent Test**: Make plans of several lengths for each session type, on different days. In each
main part, check that no place comes back after it was left, and that the first place differs between
days.

**Acceptance Scenarios**:

1. **Given** a new plan, **Then** all main exercises in the same place are next to each other.
2. **Given** a block with stretches and other exercises, **Then** exercises of the same technique are
   next to each other and the stretches come last.
3. **Given** plans for the same session on different days, **Then** which place comes first varies.
4. **Given** a plan, **When** the person sees it again that day, **Then** the order is the same.
5. **Given** a plan, **Then** each exercise is done once through with all its sets, as today.

---

### User Story 2 - No cardio in the cool-down (Priority: P1)

The owner swaps a cool-down stretch. Every alternative is something that suits a cool-down, never step
jacks or a march.

**Why this priority**: cardio at the end undoes the cool-down. It is small and useful on its own.

**Independent Test**: Swap each cool-down exercise through all its alternatives, reshuffle many times,
and go through Another idea in Try something new. Repeat with a cardio exercise that has Cool-down
picked. No cardio appears in a cool-down.

**Acceptance Scenarios**:

1. **Given** any session type, **When** a plan is made or reshuffled, **Then** its cool-down has no
   cardio.
2. **Given** a cool-down exercise, **When** it is swapped, or replaced because it no longer fits the
   profile, **Then** the new one is not cardio.
3. **Given** an exercise in any part, **When** it is swapped, **Then** exercises meant for that part
   come first, and others only after all of those have been shown.
4. **Given** a saved set, **When** Try something new suggests a change to the cool-down, **Then** the
   exercise is not cardio.
5. **Given** a cardio exercise, **When** the person opens its page, **Then** Cool-down is not offered
   among its parts. An earlier Cool-down pick is ignored.

---

### User Story 3 - Cardio is one block, after a start (Priority: P2)

A Desk break includes two cardio exercises. They come one after the other, after two chair exercises,
and the rest of the main part follows.

**Why this priority**: it ends the jumping between cardio and stretching. It builds on User Story 1.

**Independent Test**: Make many plans of every type except Cardio. Wherever the
main part has cardio, check that it is one block with 1–3 exercises before it. Check that no Calm
morning has cardio in its warm-up.

**Acceptance Scenarios**:

1. **Given** a session type other than Cardio, **When** its main part has cardio and at least one other
   exercise, **Then** all that cardio is one block with 1–3 main exercises before it.
2. **Given** a warm-up, **Then** it may include cardio meant for a warm-up, such as marching, as today.
   If there is more than one, they are next to each other. **Given** a Calm morning, **Then** its
   warm-up has no cardio, even if the person picked Warm-up for a cardio exercise.
3. **Given** a main part with cardio, **Then** the first place is one that lets the cardio follow 1–3
   exercises without splitting another block, if there is one.
   Cardio is done standing, so any other standing exercises are next to it.
4. **Given** a Cardio session, **Then** its main part is all cardio, as today.

---

### User Story 4 - Changes keep the order (Priority: P2)

The owner swaps a wall exercise and gets another wall exercise. In a saved set, a suggested mat exercise
lands beside the set's other mat exercises.

**Why this priority**: without it, a few swaps bring the jumping back.

**Independent Test**: Swap main exercises repeatedly and check the order after each swap. Accept added
exercises in a saved set and check where they land.

**Acceptance Scenarios**:

1. **Given** a main exercise, **When** it is swapped, **Then** alternatives in the same place come
   first, and the new exercise takes the old one's position.
2. **Given** no alternatives left in that place, **When** it is swapped, **Then** the new exercise joins
   the block for its own place, and the others keep their order.
3. **Given** an exercise replaced because it no longer fits the profile, **Then** the same rules apply.
4. **Given** a saved set, **When** the person accepts an added exercise, **Then** it goes after the last
   exercise in the same place within its part, or at the end of the part if there is none. The rest of
   the set doesn't move.

---

### User Story 5 - Warm-up and cool-down go place by place too (Priority: P3)

The cool-down no longer goes from standing to the mat and back to standing.

**Why this priority**: these parts are short, so it happens less, but it is the same annoyance.

**Independent Test**: Make plans for every session type and check that no place comes back within the
warm-up or within the cool-down.

**Acceptance Scenarios**:

1. **Given** a new plan, **Then** warm-up exercises in the same place are next to each other, and so are
   cool-down exercises.
2. **Given** a Calm morning with a breathing exercise in its cool-down, **Then** the session still ends
   on it, even if that means returning to a place.

---

### Edge Cases

- The main part has only cardio, for example in a very short Desk break: cardio comes first.
- Every possible first block has more than three exercises: the cardio goes after the third one and
  splits that block. If the block is standing, nothing changes place. Otherwise this is the only case
  where the main part returns to a place.
- A main part in a single place, such as a tai chi Weekend longer: only the order by technique applies.
- Plans kept from before this feature stay as they are until they are reshuffled, used or changed.
- A cardio exercise with only Cool-down picked counts as having no pick.
- A set whose cool-down already has cardio, added by the person, is not changed.
- A position chosen on Today still limits every exercise. The order applies within it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST work out the place of every exercise version from its existing position and
  equipment, following the table above, without tagging exercises by hand.
- **FR-002**: In a new or reshuffled plan, main exercises in the same place MUST be next to each other,
  except when the cardio has to split a block (Edge Cases).
- **FR-003**: Within a block, exercises of the same technique MUST be next to each other, with stretching
  last.
- **FR-004**: The order of the places MUST vary by day, and MUST stay the same for a kept plan.
- **FR-005**: The app MUST NOT put cardio in a cool-down when it makes, reshuffles or repairs a plan,
  swaps an exercise or suggests a change to a set.
- **FR-006**: The exercise page MUST NOT offer Cool-down as a part for cardio, and planning MUST ignore
  such picks made earlier.
- **FR-007**: In session types other than Cardio, all cardio in the main part MUST be one block, with 1–3
  main exercises before it whenever there are others. Cardio MAY be in a warm-up as today, next to
  each other if there is more than one, but MUST NOT be in the warm-up of a Calm morning.
- **FR-008**: Swap and automatic replacement MUST offer exercises meant for the part before any others,
  and, in the main part, those in the same place before those elsewhere.
- **FR-009**: After a swap or an automatic replacement, a plan that followed FR-002 and FR-007 MUST still
  follow them, and the unchanged exercises MUST keep their order.
- **FR-010**: An exercise added through Try something new MUST go beside the exercises in the same place
  in its part. The rest of the set MUST NOT be reordered.
- **FR-011**: Warm-up and cool-down exercises MUST be grouped by place too, except that a Calm morning
  still ends on its breathing exercise.
- **FR-012**: Apart from the cardio rules, this feature MUST NOT change which exercises a new plan
  contains, their amounts or its length.

### Key Entities

- **Place**: Standing, wall, chair or mat. Worked out from the exercise version, not stored.
- **Block**: Neighbouring exercises in one place, or the neighbouring cardio exercises, within one part
  of a session. It is only an order: it isn't stored or shown.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Across at least 200 days for each session type, several lengths and several profiles, no
  main part returns to a place it has left, except in the case described in Edge Cases.
- **SC-002**: The main part of a 30-minute Strength keeper with all equipment changes place about 2 times
  on average, down from 5.5.
- **SC-003**: Across the same plans, all swaps and all Try something new suggestions, no cardio appears in
  a cool-down.
- **SC-004**: In 100% of plans other than Cardio whose main part has cardio and other exercises, that
  cardio is one block with 1–3 main exercises before it. No Calm morning has cardio in its warm-up.
- **SC-005**: Over 30 days of the same session, no single place comes first every day when the main part
  has two or more places and no cardio.
- **SC-006**: Plans without cardio before or after this feature contain the same exercises and amounts
  as before.

## Assumptions

- Cardio in the warm-up is separate from the main part's cardio block, so a session can have both.
- The warm-up of a Cardio session is not changed: it has no cardio today, since the main part is all
  cardio.
- "No cardio in the cool-down" is stronger than a Cool-down pick, since such picks are one way it gets
  there.
- Moderate exercises meant for the cool-down, such as downward dog, stay allowed there.
- The person's own order in saved sets is theirs. The app never rearranges a set by itself.

### Out of scope

- Rounds: going through a mini-set several times.
- Headings for the blocks on the plan screen or in the player.
- A button to put an existing saved set in order.
- Changes to the starter sets, or to which part each exercise is meant for.
