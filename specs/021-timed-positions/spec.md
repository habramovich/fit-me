# Feature Specification: Do a repetition exercise by time

**Feature Branch**: `021-timed-positions`

**Created**: 2026-12-26

**Status**: Draft

**Input**: Owner request: "it's really an ability to convert repetition exercise into timed and define
the point of switching pose. Exercise already exists: lunge to hamstring stretch".

## What changes

Today "Low lunge to hamstring stretch" is counted: rock between the two positions 5 times per side.
The person wants to stay in the lunge for a while, then move to the hamstring stretch and stay there.

In a saved set, an exercise like this can be switched from **Repetitions** to **Timed**, with a number
of seconds for each of its two positions. The switching point is the end of the first position.

```text
|<------ lunge, 30 s ------>|<--- hamstring stretch, 45 s --->|   then the other side
                            ^ switching point
```

**Which exercises**: those counted in repetitions that move slowly between two positions (37 in their
standard version, among them glute bridge, bird dog, split squat and wall push-up). It goes by the
version in the set. Swinging and flowing movements, movements with three or more positions, and those
counted in another way ("each direction") stay counted.

**Starting times**: 30 and 30 seconds. For strength exercises 10 and 20, because their first position
is usually just the start, such as lying flat before a glute bridge.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Make an exercise in a set timed (Priority: P1)

The owner has Low lunge to hamstring stretch in a set. They choose Timed for it, give the lunge 30
seconds and the stretch 45, and play the set. The clock runs through both positions, and the figure
moves to the stretch at 30 seconds.

**Why this priority**: it is the whole request.

**Independent Test**: In a set, switch the lunge exercise to Timed, set 30 and 45, and play it on
both sides. Check the set's length, then switch back to Repetitions.

**Acceptance Scenarios**:

1. **Given** a set with a qualifying exercise, **Then** it offers Repetitions or Timed, with
   Repetitions chosen.
2. **Given** an exercise that doesn't qualify, **Then** no choice is shown and nothing changes.
3. **Given** the person chooses Timed, **Then** they see seconds for the first and the second
   position, each with a small picture of it. They begin at the starting times above and can be
   changed from 10 to 300 in steps of 5.
4. **Given** a timed exercise is played, **Then** it waits for Start and counts in, like other timed
   exercises, and one clock runs for both positions.
5. **Given** the first position's time is over, **Then** the figure moves to the second position, the
   text under it changes to match, and a sound marks the change when sound cues are on.
6. **Given** an exercise done on each side, **Then** both positions are done on one side, the app
   waits for the change of side as usual, and both are done on the other.
7. **Given** Pause, **Then** the clock and the switching point both wait.
8. **Given** a timed exercise, **Then** the player and the set say to hold each position rather than
   count, the player shows when the switch comes, and the set's length counts its seconds.
9. **Given** the person switches back to Repetitions, **Then** the repetitions and sets return.
10. **Given** a timed exercise finishes, **Then** it counts as done, with the same rating question and
    history as before.

---

### Edge Cases

- The person has sound cues off: the change is still shown by the figure and the text.
- The app is left during a hold: it pauses, as today, and continues from the same second.
- Reduced motion: the figure jumps to the second position instead of moving.
- The person skips or finishes early during the first position: the second is not shown.
- Sets saved before this feature open and play unchanged.
- A device still running the previous version of the app plays the exercise counted, as before, and
  doesn't lose the times.
- "Try something new" may replace a timed exercise; its replacement is counted as usual.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A qualifying exercise in a set MUST offer Repetitions or Timed, without any change to
  the exercise itself or to other sets.
- **FR-002**: Timed MUST hold a number of seconds for each of the two positions, kept with the set.
- **FR-003**: Playing a timed one MUST run one clock, show the first position, then move to the second
  when the first position's seconds are over, and do this on each side where the exercise has sides.
- **FR-004**: The switch MUST be shown in the figure and its text, and marked by a sound when sound
  cues are on.
- **FR-005**: Set length, session record, progress and ratings MUST treat it as a timed exercise of
  the same exercise.
- **FR-006**: Exercises and sets not switched to Timed MUST behave exactly as before.
- **FR-007**: It MUST work offline.

## Success Criteria *(mandatory)*

- **SC-001**: Making an exercise timed and setting both times takes under 30 seconds.
- **SC-002**: The switch happens at the chosen second, on each side.
- **SC-003**: A person can follow it without touching the phone between Start and the change of side.

## Assumptions

- The choice lives in a saved set, where amounts can already be changed. To use it on a planned
  session, the person saves the plan as a set.
- One switch per side: first position, then second. No alternating back and forth.
- The exercise's written steps stay as they are; a short line about holding covers the difference.

### Out of scope

- Choosing Timed in a planned session, on the exercise page or as a general preference.
- Joining two separate exercises into one.
- Planned sessions choosing timed versions by themselves.
