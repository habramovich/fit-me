# Feature Specification: Plan a session by position

**Feature Branch**: `019-position-plans`

**Created**: 2026-12-26

**Status**: Draft

**Input**: Owner request: "I like to be able to plan exercises as 'standing only' (as an example)."

## The choices

| Position | What the session contains |
|---|---|
| Any position | No limit: sessions work as they do today (default) |
| Standing only | Every exercise is done on your feet. A wall or chair may be used for support |
| Chair only | Every exercise is done on a chair, or with a chair while seated or rising from it |
| Mat only | Every exercise is done on the mat: kneeling, lying, or sitting on the floor |

- The choice covers the **whole session**, warm-up and cool-down included. That is what "only" means.
- It looks at the version of the exercise the person will do. Many standing exercises have an easier
  seated version, so they can appear in a Chair only session.
- Kneeling and lying are one choice. Kneeling alone has too few exercises to fill a session.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Plan a session in one position (Priority: P1)

The owner has no wish to get down on the floor today. On Today, a new **Position** choice sits after
Focus, with Any position selected. They pick Strength keeper, Standing only and 20 minutes. Every
exercise in the plan, from warm-up to cool-down, is done standing. Swapping an exercise brings
another standing one.

**Why this priority**: it is the request itself, and it works with the existing session types,
focuses, sets and player.

**Independent Test**: On Today pick each position in turn with a 20-minute Strength keeper. Open the
plan and check every exercise's position. Swap several, reshuffle, and check again. Pick Any position:
the plan is the same as before this feature.

**Acceptance Scenarios**:

1. **Given** Today, **Then** a Position choice is shown after Focus, with Any position selected.
2. **Given** a position other than Any, **When** the plan is made, **Then** every exercise in the
   warm-up, main part and cool-down is a version done in that position.
3. **Given** an exercise whose usual version for this person is in another position, **When** an
   easier version is in the chosen position, **Then** the plan may use the easier version. **When**
   only a harder version is, **Then** the plan leaves the exercise out.
4. **Given** a plan with a position, **When** the person swaps an exercise, reshuffles the plan, or
   an exercise is replaced because it no longer fits their profile, **Then** the new exercise is in
   that position too.
5. **Given** a focus and a position, **When** the plan is made, **Then** both apply. **When** too few
   exercises suit both, **Then** the main part is filled with other exercises in the same position,
   and the plan shows the existing note about the focus. The position is never relaxed.
6. **Given** a position with too few exercises to fill the time, **Then** the plan is shorter than
   asked and says that this is all there is in that position.
7. **Given** a position with too few exercises for any plan, **Then** the plan screen says so and
   offers the same session in any position.
8. **Given** a plan made with a position, **When** the person sees it again (the planned-session card,
   Review, Start, or after reopening the app), **Then** it is the same plan and shows its position.
9. **Given** the same session type, length and focus with two different positions, **Then** each has
   its own kept plan, and choosing one never replaces the other.
10. **Given** a plan with a position, **When** the person saves it as a set, **Then** the suggested
    name includes the position.
11. **Given** plans kept before this feature, **Then** they open and play unchanged, as Any position.

---

### User Story 2 - Only offer positions that can work (Priority: P2)

Some combinations can't make a session: Desk break never uses the mat, Cardio's main part is always
standing, and Chair only needs a chair. Today shows only the positions that can work for the chosen
session type and the equipment in the profile.

**Why this priority**: it prevents dead ends. Without it, those combinations still end safely with
the message from User Story 1.

**Independent Test**: Go through the five session types and compare the positions offered with the
table below. Remove the chair, then the mat, from the profile and look again.

| Session type | Positions offered |
|---|---|
| Calm morning, Strength keeper, Weekend longer | Any, Standing only, Chair only, Mat only |
| Desk break | Any, Standing only, Chair only |
| Cardio | Any, Standing only |

**Acceptance Scenarios**:

1. **Given** a session type, **Then** only the positions in its row are offered.
2. **Given** a profile without a chair, **Then** Chair only is not offered. **Given** a profile
   without a mat, **Then** Mat only is not offered.
3. **Given** a chosen position, **When** the person switches to a session type that doesn't offer it,
   **Then** the choice shows Any position. **When** they switch back, **Then** their choice returns.
4. **Given** Cardio with Standing only, **Then** the warm-up and cool-down are standing as well.

---

### Edge Cases

- Butterfly and boat pose are done sitting on the mat, so they belong to Mat only, not Chair only.
- Standing exercises that hold a wall or a chair count as standing. The person's equipment still
  decides whether they can be used.
- A person who goes easy on an area normally gets the easier version. If that version is seated and
  only the standard one is standing, Standing only leaves the exercise out.
- A chair or mat is removed from the profile while a plan that needs it is kept: its exercises are
  replaced as they are today, within the position. If nothing is left, the message in scenario 7 of
  User Story 1 appears.
- An old or edited link asks for a position its session type doesn't offer: it opens as Any position.
- The position chosen on Today is forgotten when the person leaves Today, like the focus. A kept plan
  keeps its own.
- Offline: planning by position works without a connection, like the rest of planning.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer the four positions in the table above, worked out from each exercise
  version's existing position and equipment, without tagging any exercise by hand.
- **FR-002**: Today MUST show a Position choice after Focus, with Any position selected by default.
- **FR-003**: Every exercise in a plan with a position other than Any MUST be a version done in that
  position, in all three parts of the session.
- **FR-004**: A position MUST NOT give a person a harder version than the same session type would give
  them with Any position. It MAY give an easier one.
- **FR-005**: All other planning rules MUST apply as they do without a position: equipment, areas to
  avoid or go easy on, "not for me" marks, favourites, history, classes, session type and level.
- **FR-006**: A focus and a position MUST work together. When few exercises suit both, the focus is
  relaxed with its existing note, and the position is not.
- **FR-007**: Swap, Reshuffle and the automatic replacement of exercises that no longer fit MUST keep
  the position.
- **FR-008**: When a plan is shorter than asked because of its position, or can't be made at all, the
  plan screen MUST say so and name the position. When it can't be made, it MUST offer the same session
  in any position.
- **FR-009**: A plan MUST be kept with its position, once per session type, length, focus and position.
  Plans kept before this feature MUST open and play unchanged and count as Any position.
- **FR-010**: The planned-session card and the plan screen MUST show a position other than Any, and the
  name suggested by "Save as set" MUST include it.
- **FR-011**: A plan with Any position MUST be identical to the plan made before this feature for the
  same person, day, session type, length, focus, settings and history.
- **FR-012**: Today MUST offer only the positions that suit the session type (User Story 2 table) and
  the chair and mat in the profile.
- **FR-013**: Session records, Progress and sounds MUST treat a plan with a position like any other
  plan of its session type.

### Key Entities

- **Position choice**: Any, Standing only, Chair only or Mat only. Worked out from the exercise
  version, not stored on it.
- **Plan (kept)**: Gains a position (Any when absent). Identified by session type, length, focus and
  position.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Across at least 200 plans for each offered combination of session type and position, for
  several profiles, 100% of exercises are in the chosen position, also after swaps.
- **SC-002**: With only a mat, a chair and a wall, every offered combination fills sessions of 5, 10,
  15 and 20 minutes without being cut short.
- **SC-003**: Plans with Any position are identical to the plans made before this feature in 100% of
  cases tested.
- **SC-004**: No plan contains a harder version than the person would get with Any position.
- **SC-005**: Planning a standing-only session takes one extra tap on Today.
- **SC-006**: On a 360-pixel-wide phone, all position choices are readable without sideways scrolling.

## Assumptions

- "Only" is strict and includes the warm-up and cool-down. A shorter honest session is better than a
  floor exercise in a standing one.
- The choice is made per session on Today. It is not a profile setting, and it is not remembered
  between visits, like the focus.
- Long sessions (30 to 45 minutes) in Chair only or Mat only may come out shorter for some people,
  mostly in Calm morning. The existing "shorter than" message covers this.
- The exercise library has the 129 exercises of the back batch (018). This feature adds none.

### Out of scope

- A position filter in the Library, starter sets or the Schedule's planned home sessions.
- "Try something new" on a saved set: it doesn't know the position the set was planned with.
- Allowing two positions at once (for example standing and chair) or leaving one out ("no kneeling").
- Combining two exercises into one timed exercise, which is the next feature.
