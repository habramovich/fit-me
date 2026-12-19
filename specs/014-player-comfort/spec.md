# Feature Specification: Session player comfort

**Feature Branch**: `014-player-comfort`

**Created**: 2026-12-13

**Status**: Draft

**Input**: Owner feedback after using the player: (1) during a session not all information fits
the screen; hide the "how to" cues by default and show them only when needed; (2) be able to
hide the "Too easy / Just right / Too hard" question after an exercise, keeping it only for new
ones; (3) at the start of each exercise, show it and ask "Are you ready to start?", because some
exercises need a move from lying down to standing or some equipment, and a 5 s countdown on
timed exercises is not enough; (4) for repetition exercises, don't make the person tap Done after
each set or side: done means done (timed exercises stay as they are). Owner answers: the rating
appears only the first time an exercise is done, with a Profile choice to always ask; "Skip next
time" (not for me) moves to the ready screen; after Start, a timed exercise gets a 3-2-1
countdown and a rep exercise starts at once; the ready screen comes before every exercise, rep or
timed; the recommended range line moves into the "How to" panel; the panel is not remembered
between exercises.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Done means done for rep exercises (Priority: P1)

The owner plays Glute bridge: 3 sets of 12. Today the main button reads "Set done" and has to be
tapped after each set, and a per-side rep exercise also stops between sides with a "Switch
sides" countdown. The owner does the sets at their own pace and only wants to say when the whole
exercise is finished. After this change the screen shows the full amount ("12 reps · 3 sets") and
one **Done** ends the exercise, whatever its sets and sides.

**Why this priority**: It removes several taps from every rep exercise in every session, and the
taps come mid-movement, when the person is on the floor or holding a weight.

**Independent Test**: Play a rep exercise with 3 sets, and a per-side rep exercise with 2 sets.
Each one ends with a single tap on Done, with no set counter and no switch-sides prompt in
between.

**Acceptance Scenarios**:

1. **Given** a rep exercise with several sets, **When** it is playing, **Then** the screen shows
   the reps and the number of sets together (e.g. "12 reps · 3 sets") and the main button reads
   **Done** from the start.
2. **Given** a per-side rep exercise, **When** it is playing, **Then** the screen says the amount
   is per side (e.g. "10 reps per side · 2 sets") and no "Switch sides" prompt appears.
3. **Given** a rep exercise is playing, **When** the person taps Done, **Then** the exercise is
   recorded as done and the player moves on (to the rating if it is asked, otherwise to the next
   exercise).
4. **Given** a timed exercise (per side or not), **Then** it works as before: side 1 clock,
   "Switch sides" with its 5 s countdown, side 2 clock, and **Finish early**.

---

### User Story 2 - "Ready to start?" before every exercise (Priority: P1)

The owner finishes a lying stretch, and the next exercise is a standing kettlebell swing. Today a
timed exercise gives 5 seconds and then its clock runs, and a rep exercise just appears. After
this change every exercise opens on a **Ready to start?** screen. It shows the exercise moving,
its name, the amount (reps, sets and sides, or time and sides) and the equipment it needs. Nothing
counts until the owner taps **Start**. A timed exercise then counts 3-2-1 and its clock starts;
a rep exercise starts at once. From the same screen the owner can **Skip** the exercise, or tap
**Not for me** so it won't be suggested again.

**Why this priority**: Timed exercises lose their first seconds today, and the owner can't see
what's coming, or what equipment to fetch, before it starts.

**Independent Test**: Play a set mixing lying, standing, timed and rep exercises, some with
equipment. Before each one, wait on the ready screen for a minute: no clock runs and the session
time does not grow. Tap Start and check the 3-2-1 for timed exercises and the immediate start for
rep exercises.

**Acceptance Scenarios**:

1. **Given** a session starts or an exercise ends, **When** the next exercise comes up, **Then**
   the ready screen shows its figure demonstrating the movement, its name, its amount and its
   equipment ("No equipment" when it needs none), with a **Start** button.
2. **Given** the ready screen is showing, **When** the person waits any length of time, **Then**
   no exercise clock runs and the session's active time does not increase.
3. **Given** the ready screen for a timed exercise, **When** the person taps Start, **Then** a
   3-2-1 countdown runs and the exercise clock then starts at its full time.
4. **Given** the ready screen for a rep exercise, **When** the person taps Start, **Then** the
   exercise starts at once with its Done button.
5. **Given** the ready screen, **When** the person taps **Skip**, **Then** the exercise is
   recorded as skipped and the next exercise's ready screen appears.
6. **Given** the ready screen, **When** the person taps **Not for me**, **Then** the exercise is
   marked "not for me" (won't be suggested again, undo from its page in the Library), recorded as
   skipped, a short notice says so, and the player moves to the next exercise.
7. **Given** the person goes **Back** to the previous exercise, **Then** its ready screen
   appears.
8. **Given** a timed per-side exercise, **Then** only the first side has the ready screen; the
   second side keeps the 5 s "Switch sides" countdown.

---

### User Story 3 - Ask how it went only for new exercises (Priority: P2)

The owner has done Cat-cow dozens of times and is tired of rating it after every session. After
this change the "How was it?" question appears only the first time the owner finishes an
exercise. For an exercise done before, in any version, the player goes straight on to the next
exercise. A Profile choice, **Ask how it went**, offers "After new exercises only" (the default)
and "After every exercise".

**Why this priority**: It removes a tap from most exercises in a familiar session, but the
ratings are only used in Progress, so it matters less than the flow of the exercise itself.

**Independent Test**: With the default choice, play a set where some exercises have been done
before and some never have. The rating appears only after the new ones. Switch the Profile choice
to "After every exercise" and the rating appears after each one.

**Acceptance Scenarios**:

1. **Given** the default choice and an exercise the person has never finished (in any version),
   **When** they finish it, **Then** the rating question appears as today, "Skip next time"
   included.
2. **Given** the default choice and an exercise the person has finished before (in any version,
   in any earlier session), **When** they finish it, **Then** no question appears, it is recorded
   as done without a rating, and the next exercise's ready screen appears.
3. **Given** an exercise appears twice in one session and is new, **Then** only the first finish
   asks.
4. **Given** an exercise was only ever skipped before, **Then** it still counts as new.
5. **Given** "After every exercise" is chosen, **Then** the question appears after every finished
   exercise, as today.
6. **Given** the person changes the choice on one device, **Then** their other devices follow it.

---

### User Story 4 - A player that fits the screen (Priority: P2)

On a phone held upright, the figure, title, count, cues, range line and buttons don't all fit,
and the owner has to scroll mid-exercise. After this change the cues and the recommended range
("Recommended 8–12 reps") are folded behind a **How to** button. Tapping it opens them; tapping
again closes them. Every exercise starts with the panel closed. The big count or clock, the title
and the controls stay in view.

**Why this priority**: The owner knows most exercises and needs the cues only now and then;
scrolling during an exercise is awkward, but the session still works without this change.

**Independent Test**: At common phone widths and heights, play several exercises with the panel
closed: everything fits without scrolling. Open How to on one exercise, move to the next: the
panel is closed again.

**Acceptance Scenarios**:

1. **Given** an exercise is playing, **Then** its cues and recommended range are hidden and a
   **How to** button is shown.
2. **Given** How to is closed, **When** the person taps it, **Then** the cues and the range
   appear; tapping again hides them.
3. **Given** How to is open, **When** the player moves to the next exercise, **Then** the panel
   is closed.
4. **Given** How to is closed, on a phone held upright (360 × 640 or larger), **Then** the figure,
   title, count and all controls fit on the screen without scrolling.
5. **Given** How to is opened or closed, **Then** the main button doesn't move under the
   person's thumb.

---

### Edge Cases

- The app goes to the background while the ready screen waits: nothing changes; it is still
  waiting when the person returns.
- The person pauses during the 3-2-1 countdown: it stops and continues on Resume.
- A single exercise played from the Library also opens on its ready screen and follows the same
  rating rule.
- A session played offline: whether an exercise is new is judged from the history available on
  the device, which includes this device's past sessions.
- Exercise history from before this feature counts: an exercise finished in any earlier session
  is not new.
- An exercise whose versions need different equipment: the ready screen shows the equipment of
  the version being played.
- The session summary keeps its "rated" count, which is now usually lower than "done".

## Requirements *(mandatory)*

### Functional Requirements

**Rep exercises (US1)**

- **FR-001**: A rep exercise MUST end with a single Done, whatever its number of sets and sides.
- **FR-002**: While a rep exercise plays, the player MUST show its full amount: reps (with any
  note such as "each direction"), "per side" when it applies, and the number of sets when more
  than one.
- **FR-003**: A rep exercise MUST NOT show a per-set counter or a switch-sides prompt.
- **FR-004**: Timed exercises MUST keep their current flow: per-side clocks with the 5 s switch
  sides countdown, and Finish early.

**Ready screen (US2)**

- **FR-005**: Before every exercise, including the first one, one reached with Back, and a single
  exercise from the Library, the player MUST show a ready screen with the exercise's figure
  demonstrating the movement, its name, its amount and the equipment of the version being
  played.
  *Changed after release (2026-12-19, owner feedback, branch `015-ready-timed-only`):* only a
  **timed** exercise has the ready screen. A rep exercise starts at once, with no Start button,
  as the person goes at their own pace and taps Done; Not for me shows while it runs, and the
  start cue plays as it appears.
- **FR-006**: While the ready screen waits, no exercise clock MUST run and the session's active
  time MUST NOT increase.
- **FR-007**: After Start, a timed exercise MUST count down 3 seconds before its clock starts at
  its full time; a rep exercise MUST start at once. This replaces the automatic 5 s Get ready.
- **FR-008**: The ready screen MUST offer Skip (recorded as skipped) and Not for me (marks the
  exercise "not for me", recorded as skipped, with a notice that says how to undo it).
- **FR-009**: The session controls (end session, back, music, poses) MUST stay available on the
  ready screen.

**Rating (US3)**

- **FR-010**: The person MUST be able to choose "Ask how it went": "After new exercises only"
  (default) or "After every exercise", in Profile; the choice MUST sync across their devices.
- **FR-011**: With "After new exercises only", the rating question MUST appear only when the
  finished exercise has never been finished before by this person, in any version and any
  session, including earlier in the current session.
- **FR-012**: When the rating question does not appear, the exercise MUST be recorded as done
  without a rating and the player MUST go to the next exercise's ready screen.
- **FR-013**: When the rating question appears, it MUST keep "Skip next time".

**Fitting the screen (US4)**

- **FR-014**: The exercise's cues and recommended range MUST be hidden behind a How to control
  that opens and closes them; each exercise MUST start with them hidden.
- **FR-015**: With How to closed, the player MUST fit a 360 × 640 portrait screen without
  scrolling, and opening or closing How to MUST NOT move the main button.

### Key Entities

- **Rating preference**: the person's "Ask how it went" choice (new exercises only, or every
  exercise), part of their synced profile, with a default for people who never chose.
- **Exercise history**: which exercises the person has ever finished (outcome "done"), drawn
  from their past sessions; decides whether an exercise is new.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep exercise takes exactly one tap to finish, down from up to six (3 sets × 2
  sides) today.
- **SC-002**: In a familiar session (every exercise done before), with the default choice, the
  person taps once per exercise to start and once per rep exercise to finish, and never answers a
  rating.
- **SC-003**: No timed exercise loses time while the person moves into position: its clock starts
  only after they tap Start and the 3-2-1 ends.
- **SC-004**: On a 360 × 640 portrait phone, every exercise in the library plays with the figure,
  title, count and controls visible without scrolling.
- **SC-005**: The session's recorded active time does not include time spent waiting on ready
  screens.

## Assumptions

- Ratings are shown only in Progress; the planner does not use them, so asking less often changes
  no plan.
- "New" is judged per exercise, not per version: the owner chose "first time only, any version".
- The ready screen keeps the music playing; sound cues follow the new phases (e.g. the start cue
  plays when the exercise clock starts, not when the ready screen appears).
- The 3-2-1 countdown counts toward the session's active time, like the Switch sides countdown.
- The rating question's other choices (Too easy, Just right, Too hard) are unchanged.
- The How to panel's open state is not remembered, per the owner's choice.
