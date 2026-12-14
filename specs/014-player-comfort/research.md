# Research: Session player comfort

## R1. How the player knows an exercise is new

- **Decision**: when the player opens with "After new exercises only", read the person's sessions
  once (`doneExercises(uid)` in `src/data/repo/sessions.ts`: every session, no date filter) and
  collect the ids of exercises with outcome `done`. The machine gets them as `known` through an
  event. The current session's own outcomes are added inside the machine, so a second play in the
  same session doesn't ask again.
- **Rationale**: nothing new is stored, no migration, no rules change, and history from before
  this feature counts at once (spec edge case). One person does about one session a day, so a
  year is a few hundred small documents, read once per session and served from the offline cache
  when offline. `recentSessions` (14 or 60 days) can't be reused: an exercise done three months
  ago is not new.
- **Until the list arrives** (or if the read fails), `known` is `null` and every finish asks, as
  today. The first finish is usually a minute or more after the player opens, so the list has
  normally arrived.
- **Alternatives considered**:
  - A stored "done exercises" list on the user document, updated with `arrayUnion` on each first
    finish: no growing read, but it needs a one-time backfill from all sessions anyway, a write
    path from the player, and a second source of truth that can drift from the sessions.
    Revisit if sessions per person reach the low thousands.
  - Using the planner's 14-day `HistorySummary`: wrong answer for anything older than two weeks.

## R2. The ready screen: a phase, not a sheet

- **Decision**: a new machine phase `ready`, entered by every `goTo` (first exercise, next, Back,
  after Skip). The player screen itself is the ready screen: the figure plays to demonstrate the
  move, the title and the amount sit where they will be during the exercise, an equipment line and
  "Not for me" appear, and the main button reads **Start**. Event `start` leaves it.
- **Rationale**: the spec asks for the figure, name and amount, which the player layout already
  shows. Staying in place means the main button doesn't move from Start to Done, and the screen
  doesn't change size. A sheet (like today's Get ready) would cover the figure, which is the thing
  the owner wants to see before starting.
- **Session time**: a `tick` in `ready` changes nothing, not even `elapsed` (FR-006). `pause` and
  `hidden` are ignored in `ready` (nothing is running), so the pause button is hidden there.
- **Alternatives considered**: keeping the 011 `getReady` sheet with a Start button: covers the
  figure and gives two screens for one step.

## R3. 3-2-1 after Start

- **Decision**: phase `countdown` (replaces `getReady`), `COUNTDOWN_SECONDS = 3`, timed exercises
  only. Ticks count toward `elapsed`, like Switch sides. It can be paused. The big count shows 3,
  2, 1 with "Get ready" under it; the main button is disabled and reads "Starting…". There is no
  "Start now": three seconds is shorter than the tap.
- **Rationale**: the owner chose a short countdown after Start; the person has already confirmed
  they are in position, so it only needs to cover the hand moving from the screen to the mat.
- **Sound**: the cue `tick` on each countdown second and `start` when the clock starts.

## R4. Rep exercises: one Done

- **Decision**: event `setDone` becomes `done`; for a rep exercise it completes the exercise
  whatever its sets and sides. `PlayerState.set` is removed (nothing reads it any more). The
  `switchSide` phase is only reached by timed exercises. The display shows the amount: big number
  = reps, detail = "reps · 3 sets", "reps per side · 2 sets", "reps each direction", and so on.
- **Rationale**: FR-001–FR-003. Keeping a set counter that nothing advances would be dead state.

## R5. Asking for a rating

- **Decision**: a pure helper in `machine.ts`, `asksRating(state)`: `true` when `state.known` is
  `null`, otherwise `true` only when the exercise is not in `known` and has no `done` outcome at
  another index of this session. `complete` goes to `rating` when it asks, otherwise records
  `{ outcome: 'done', rating: null }` and goes to the next exercise's `ready`.
- **Preference**: `Profile.askRating: 'new' | 'all'`, default `'new'`, read through
  `withDefaults` (unknown values read as `'new'`). The shell passes it to the player as a prop
  (three call sites: `PlayerScreen` direct, `SetPlayer`, `PlanPlayer`); `usePlayer` sends
  `known: null` for `'all'`. Profile edits are merge writes to the existing `profile` map, so no
  rules change.
- **Alternatives considered**: a React context like the poses preference: only the player reads
  it, so a prop is simpler.

## R6. "Not for me" from the ready screen

- **Decision**: a link-style button on the ready screen that sets the mark `notForMe` (existing
  `setMark`), shows the existing notice ("… won't be suggested again. Undo from its page in the
  Library."), and dispatches `skip` (recorded as skipped). The rating sheet keeps "Skip next time"
  as it is.
- **Rationale**: the rating sheet now rarely appears, so the mark needs a home that is always
  reached; the ready screen is the moment the person decides whether to do the exercise.

## R7. Fitting the screen

- **Decision**: a **How to** toggle (`aria-expanded`) under the title opens a panel with the
  recommended range and the cues. Local state in `PlayerScreen`, reset when the exercise index
  changes. The player becomes exactly one screen tall (`height: 100dvh`, with `min-height: 0` on
  the flex children) and the main button keeps its place at the bottom. With the panel open, the
  figure gives up height (a smaller `max-height`) and the panel scrolls inside the space between
  the title and the controls, so nothing below it moves.
- **Rationale**: FR-014–FR-015. A sheet would cover the controls or the figure; growing the page
  would push the main button down.
- **Check**: at 360 × 640, 390 × 844 and 412 × 915 portrait, a tablet portrait and landscape, with
  poses on and off, How to open and closed, in a real browser (AGENTS.md lesson).

## R8. Sound cues

- **Decision**: in `cueFor`:
  - `start` when `doing` begins (unchanged);
  - `tick` on entering `countdown` and on each countdown second;
  - `chime` when a timed clock runs out on its own, whatever comes next (rating, the next
    exercise's ready screen, or the end of the session);
  - nothing when the ready screen appears (the person is moving; the chime or their own tap
    already marked the end).
  The `getReady` → `switch` rule goes. The Profile Sound section's text changes to "Cues count
  you in after Start, chime as a countdown ends, and mark side switches."
