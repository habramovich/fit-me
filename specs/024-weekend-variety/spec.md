# Feature Specification: A varied Weekend longer

**Feature Branch**: `024-weekend-variety`

**Created**: 2026-12-26

**Status**: Draft

**Input**: Owner request: "Why 'weekend longer' has 'more tai-chi' in the description? I've never asked
for that. Weekend sessions just longer and have more variety of exercises, including some cardio, some
strength, etc."

This replaces the Weekend longer line of FR-009 in
[003-profile-planner](../003-profile-planner/spec.md), which asked for "at least one tai chi move".

## What happens today

Weekend longer prefers tai chi, and its description says so. Measured on 200 simulated days per case:

- With the default profile, every main exercise is tai chi in sessions of up to 20 minutes, and 83% are
  at the usual 35 minutes. Only 8% of the 35-minute sessions have both cardio and strength.
- With yoga and mobility set to Lots, none of the 35-minute sessions has any cardio or strength.
- The tai chi preference is only half of it. Any type set to Lots takes over in the same way: with
  strength set to Lots and no tai chi preference, the whole main part would be strength.

The types are yoga, tai chi, strength, mobility, stretching and cardio.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A bit of everything (Priority: P1)

On Saturday morning the owner plans a 35-minute Weekend longer. Its main part has yoga, tai chi,
strength, mobility, stretching and cardio, two or three of each. They like yoga and mobility most, so
there is a little more of those. On Today, the session is described as "Longer, with a bit of
everything".

**Why this priority**: it is the request. Without it, the weekend is one or two types of exercise.

**Independent Test**: Make plans of several lengths on many days, with different types set to Lots.
Count the types in each main part.

**Acceptance Scenarios**:

1. **Given** a Weekend longer of 20 minutes or more and a profile that allows all six types, **Then** its
   main part has at least five of them.
2. **Given** a type set to Lots, **Then** the main part has a little more of it on average, and it doesn't
   take over.
3. **Given** a profile with every type set to Some, **Then** tai chi appears about as often as yoga or
   strength.
4. **Given** Today or the Schedule form, **Then** Weekend longer is described as "Longer, with a bit of
   everything".

---

### User Story 2 - Always some cardio and some strength (Priority: P1)

The owner has only 10 minutes, too short for every type. The main part still has one cardio and one
strength exercise among its four.

**Why this priority**: the owner named these two. Shorter sessions have no room for all six types, so
spreading them isn't enough: with yoga and mobility set to Lots, about 3 in 4 ten-minute sessions would
have no cardio.

**Independent Test**: Make 10-minute plans on many days and check that each main part has both.

**Acceptance Scenarios**:

1. **Given** a Weekend longer of 10 minutes or more, **Then** its main part has at least one cardio and
   one strength exercise, whatever is set to Lots.
2. **Given** a type set to None, or no exercise of that type that fits the equipment, position or focus,
   **Then** the session is planned without it, with no error or note.
3. **Given** a strength class today, or one attended yesterday, **Then** strength is not added on
   purpose, and the plan says "Lighter on strength", as it does now. The same goes for a cardio class.

---

### User Story 3 - Swaps keep the mix (Priority: P2)

The owner swaps the session's only cardio exercise and is offered another cardio exercise first.

**Why this priority**: it keeps the mix through small changes, but new plans matter more.

**Independent Test**: Swap the only cardio and the only strength exercise in many plans and look at the
first alternative.

**Acceptance Scenarios**:

1. **Given** a main part with one cardio exercise, **When** it is swapped, **Then** another cardio exercise
   comes first, while there is one.
2. **Given** a main part with one strength exercise, **When** it is swapped, **Then** another strength
   exercise in the same place comes first, while there is one.
3. **Given** the person keeps swapping, **Then** other types are offered too. The choice is theirs.

---

### Edge Cases

- A 5-minute session has room for only one or two main exercises: both types when they fit, otherwise one.
- A focus other than Full body still decides which exercises can be in the main part. The types are
  spread among those, so a Mobility focus has no cardio or strength.
- Chair only and Mat only sessions have no cardio, since all cardio is done standing.
- Without equipment there are few strength exercises, so longer sessions have fewer of them.
- A Weekend longer already planned stays as it is until it is reshuffled or a new one is made.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Weekend longer MUST NOT prefer any type of exercise by itself. Only the person's own
  settings and history may do that.
- **FR-002**: The main part of a Weekend longer MUST be spread over the types the person allows: the more
  of a type it already has, the less likely another one is.
- **FR-003**: A type set to Lots MUST still appear a little more often than it would otherwise.
- **FR-004**: The main part of a Weekend longer of 10 minutes or more MUST have at least one cardio and one
  strength exercise, unless that type is set to None, covered by a class, or has no exercise that
  fits.
- **FR-005**: Within the ordering rules of 022, Swap and automatic replacement MUST follow the same
  preferences.
- **FR-006**: The description of Weekend longer MUST be "Longer, with a bit of everything".
- **FR-007**: Other session types, the length of a Weekend longer and the order of its exercises MUST NOT
  change.

## Success Criteria *(mandatory)*

### Measurable Outcomes

Across 200 days, for the default profile, no equipment, all equipment, and each of yoga with mobility, tai
chi, strength and cardio set to Lots:

- **SC-001**: 100% of main parts have cardio and strength at 10 minutes and longer.
- **SC-002**: At 20 minutes and longer, every main part has at least five of the six types, and no type is
  more than 40% of it.
- **SC-003**: With the default profile at 35 minutes, tai chi is 10–25% of main exercises, down from 83%.
- **SC-004**: Plans of the other four session types are identical to before.

## Assumptions

- "Variety" means variety of types in the main part. The warm-up and cool-down keep their own rules, and
  still have no cardio in the cool-down.
- A focus chosen on Today is more specific than the session type, so it wins.
- A class today, or one attended yesterday, already covers its type, so the session doesn't add it on purpose.
- The usual length stays 35 minutes, and the person can still change it.

### Out of scope

- Spreading the types in Calm morning, Desk break and Strength keeper, where a type set to Lots can also
  take over.
- The music mood of a Weekend longer.
- New exercises.
