# Feature Specification: Music follows the exercise

**Feature Branch**: `023-music-follows-exercise`

**Created**: 2026-12-26

**Status**: Draft

**Input**: Owner request: "I want music to follow exercise type (more energetic for cardio, even if
calm mood selected as default through exercise set)".

Owner answers: every exercise sets the music by its own type; the music changes when the next
exercise opens; the same rule holds in warm-up and cool-down; Profile gets a choice between music
that follows the exercise and one mood for the whole session.

## What changes

Today a session has one music mood from start to end (009). A Calm morning plan is Calm throughout,
and a saved set takes the mood of most of its exercises. A cardio exercise in either one is done to
calm music.

From now on the music follows the exercise on screen:

| Exercise type | Mood |
|---|---|
| Cardio | Upbeat |
| Strength | Steady |
| Yoga, tai chi, mobility, stretching | Calm |

A person who prefers one mood for the whole session can choose that in Profile and keep what they
have today.

This replaces 009's rule that a session has a single mood (its FR-003 and User Story 1, scenario 7)
for everyone who hasn't chosen one mood per session. The three moods themselves don't change.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Livelier music for cardio, calmer for a stretch (Priority: P1)

The owner plays a saved set of mostly stretches with music on. The stretches have calm music. When
March in place opens, the music turns upbeat, and when the next stretch opens it turns calm again.

**Why this priority**: it is the whole request.

**Independent Test**: With music on, play a set with a stretch, a cardio exercise, a strength
exercise and another stretch. Listen for Calm, Upbeat, Steady and Calm, each starting as its exercise
opens.

**Acceptance Scenarios**:

1. **Given** music is on, **When** an exercise opens, **Then** the music is in the mood for its type,
   whatever the session is: a plan of any type, a saved set, a starter set or a single exercise.
2. **Given** the next exercise has a different mood, **When** it opens, **Then** the old music fades
   out as the new music fades in, without a click or a noticeable silence.
3. **Given** the next exercise has the same mood, **When** it opens, **Then** the music carries on
   without a restart or a dip.
4. **Given** a timed exercise that waits for Start, **Then** its mood already plays while it waits.
5. **Given** the app asks how an exercise went, or waits for a change of side, **Then** the music of
   that exercise carries on.
6. **Given** an exercise in the warm-up or cool-down, **Then** the same rule applies.
7. **Given** the person skips an exercise or goes back, **Then** the music follows the exercise that
   opens.

---

### User Story 2 - Keep one mood for the whole session (Priority: P2)

The owner wants a quiet morning with no changes in the music. In Profile, under Sound, they choose
one mood for the whole session, and sessions sound as they did before this feature.

**Why this priority**: a preference on top of the main change, which works without it.

**Independent Test**: In Profile choose the whole-session option, then play a Calm morning plan that
has a cardio or strength exercise: the music stays Calm. Switch back and play it again: it changes.

**Acceptance Scenarios**:

1. **Given** Profile's Sound section, **Then** it offers two choices for what music follows: each
   exercise, or the whole session. A person who never chose has "each exercise".
2. **Given** "the whole session" is chosen, **When** a session is played, **Then** it has one mood,
   picked as before: by the plan's type, or by most of a set's exercises (calmer on a tie).
3. **Given** the choice is changed, **Then** it is saved at once, works offline, and applies on the
   person's other devices, like the other sound choices.
4. **Given** either choice, **Then** the Sound section explains in a sentence or two which music
   goes with what.

---

### Edge Cases

- Music is off: nothing plays and nothing else in the session changes.
- Music is turned on in the middle of a session: it starts in the mood of the exercise on screen.
- The person pauses, then skips to an exercise with another mood: when the music comes back, it is in
  the new exercise's mood.
- Several quick skips: only the last exercise's music is left playing; moods never pile up.
- A sound cue plays during a change of music: it is as clear as at any other time.
- The next exercise's music is changing when the session is finished or left: all music fades out as
  today.
- The choice is changed on another device during a session: it applies at once, like turning music off
  there. This is the only time the mood may change in the middle of an exercise.
- A mood that comes back later in the session continues its music; it doesn't replay the same opening.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: By default, session music MUST be in the mood of the exercise on screen: Upbeat for
  cardio, Steady for strength, Calm for yoga, tai chi, mobility and stretching.
- **FR-002**: The rule MUST apply to every kind of session and to every part of it, regardless of the
  session's type.
- **FR-003**: The mood MUST change when the next exercise opens, including before Start on a timed
  exercise, and MUST NOT change during an exercise, its change of side or its rating question.
- **FR-004**: A change of mood MUST overlap the old and new music in a fade that is complete within 3
  seconds. The same mood twice in a row MUST continue unbroken.
- **FR-005**: Profile's Sound section MUST offer a choice between music that follows each exercise
  (the default) and one mood for the whole session. The second MUST behave as music did before this
  feature.
- **FR-006**: The choice MUST be kept with the person's profile like the other sound choices (009
  FR-011). An existing profile without it MUST have the default.
- **FR-007**: The text in the Sound section MUST describe the new behaviour.
- **FR-008**: Pausing, resuming, leaving, finishing, the music button and sound cues MUST work as they
  do today.

### Key Entities

- **What music follows**: the person's choice, each exercise or the whole session, kept with their
  music and cue choices.
- **Mood**: Calm, Steady or Upbeat, as in 009. It is still worked out, never stored.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a set with all three moods, every exercise is accompanied by the mood for its type
  within 3 seconds of opening.
- **SC-002**: Every cardio exercise in the library gets Upbeat music, including in a Calm morning plan
  or a mostly calm set.
- **SC-003**: The owner listens to every change between two moods in a real session and finds none
  abrupt, broken or unpleasant.
- **SC-004**: With "the whole session" chosen, the mood of every plan type and set is the same as
  before this feature.

## Assumptions

- The type is the exercise's own technique, already shown in the app. Its easier, standard and harder
  versions all share it.
- An energetic exercise that isn't cardio, such as a kettlebell swing listed as strength, is Steady.
- The tempo jumps from one mood to the next inside the fade; it doesn't speed up step by step.
- A session with many changes of type has many changes of music. New plans already keep cardio in one
  block (022), and the whole-session choice covers anyone who dislikes it.
- Music stays off until the person turns it on (009).
- Out of scope: new moods or instruments, choosing a fixed mood, a mood per exercise chosen by the
  person, showing the mood in the player, and any change to Song ideas.
