---
description: "Tasks for doing a repetition exercise by time (021)"
---

# Tasks: Do a repetition exercise by time

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ui.md](contracts/ui.md), [quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic, plus a few
high-value component tests. Write each test first and see it fail.

**Organization**: One user story. The foundational phase holds the rule and the amounts that the
player and the set screen both need.

**Running tests**: from PowerShell (`npm.cmd test`), never from Git Bash. Format named files only.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

None. No new dependency, setting or security rule.

---

## Phase 2: Foundational (the rule and the amounts)

**Purpose**: which exercises qualify, and how two times become one timed amount.

- [X] T001 In `src/exercises/types.ts`, add optional `switchAt?: number` to `TimeDose` (seconds in the first position; the second takes the rest of `seconds`). In `src/exercises/index.ts`, with `switchAt`, `formatDose` gives "30 + 45 s per side" and `formatRange` gives "30 s, then 45 s per side" (without "per side" when the dose has no sides). `estimateSeconds` doesn't change. Extend the format tests in `src/exercises/exercises.test.ts`: both texts with and without sides, `estimateSeconds` equal with and without `switchAt`, and the existing texts unchanged.
- [X] T002 In `src/sets/edit.ts`, add `timed?: { first: number; second: number }` to `SetItem`, with a comment that `dose` keeps the repetitions. Then create `src/sets/timed.test.ts` (failing first), on the real library:
  - (a) `canTime`: true for the standard lunge to hamstring stretch (`low-lunge-hamstring`), glute bridge and bird dog; false for the kettlebell swing, hip circles, around the world and plank; for half get-up, false for the standard version and true for the easier one; every version it accepts has repetitions without `repsNote`, exactly two keyframes, no `ring`, and pace `slow`;
  - (b) `startingTimes`: 10 and 20 for strength, else 30 and 30;
  - (c) `doseOf`: 30 and 45 per side gives `kind: 'time'`, `seconds: 75`, `switchAt: 30`, `perSide: true`; without `timed` it returns the very same `item.dose` object (FR-006); so it does when the version doesn't qualify, the exercise is missing, or `timed` is malformed (a missing number, a string, `null`);
  - (d) `withTimed`: changes one item only; Timed and back again gives an item equal to the original, with no `timed` key at all (the database refuses `undefined`);
  - (e) `stepTimed`: steps of 5, stops at 10 and 300, changes only the chosen position.
- [X] T003 Create `src/sets/timed.ts` (pure) with `canTime(exercise, version)`, `startingTimes(exercise)`, `doseOf(item, exercise)`, `withTimed(items, index, timed | null)` and `stepTimed(timed, 'first' | 'second', 1 | -1)`, as in [data-model.md](data-model.md). Use `paceOf` and the version's own figure and dose, not the exercise id. Make T002 pass.

**Checkpoint**: `npm.cmd test` passes; the app behaves as before.

---

## Phase 3: User Story 1 - Make an exercise in a set timed (P1) 🎯 MVP

**Goal**: In a saved set, a qualifying exercise can be switched to Timed with seconds for each
position. The player runs one clock through both, on each side.

**Independent Test**: all ten browser steps in [quickstart.md](quickstart.md).

### Reading the amounts

- [X] T004 [US1] Use `doseOf` in place of `item.dose` in `src/sets/minutes.ts`, in `itemSeconds` in `src/sets/freshen.ts`, and where `src/player/SetPlayer.tsx` builds the player's items. Then search `src/` for any other reader of a set item's `dose`; leave the repetitions editor and saving alone. Tests: in `src/sets/timed.test.ts`, a set's length counts the seconds of a timed item on both sides; in `src/sets/freshen.test.ts`, a timed item is measured by its times and its replacement has no `timed`. In `src/sets/edit.test.ts`, moving an item keeps `timed`.

### Player and sound

- [X] T005 [P] [US1] In `src/player/machine.ts`, add a pure `positionOf(state): 1 | 2 | null`; the reducer doesn't change. Null without `switchAt`; 1 on the ready view, during 3-2-1 and while more than `seconds − switchAt` seconds are left; 2 from the tick where exactly that many are left, and during the change of side. Extend `src/player/machine.test.ts`: with 30 and 45 per side, step through every second of both sides (SC-002); the same with a pause and a hidden app in the first position; side 2 starts at 1; a plain timed exercise and a rep exercise give null.
- [X] T006 [US1] In `src/sound/cues.ts` (after T005): `tick` in the last 3 seconds of the first position, then the existing `switch` cue when the position goes from 1 to 2 on a clock tick. Extend `src/sound/cues.test.ts`: three ticks and one switch cue on each side; nothing at the switch while paused, or after Skip or Finish early in the first position; the end of a side and of the exercise sound as before; a plain timed exercise has no new cue.

### Figure

- [X] T007 [P] [US1] In `src/figure/geometry.ts`, add pure `stayPhaseAt(elapsed, stay: 0 | 1)`. For 0: `{ transition: 0, k: 0, moving: false }`. For 1: one move from the first pose to the second in 1.5 seconds, then `{ transition: 1, k: 0, moving: false, held: true }`. Test both in `src/figure/geometry.test.ts`, beside the `holdPhaseAt` tests.
- [X] T008 [US1] In `src/figure/Figure.tsx` (after T007), add the prop `stay?: 0 | 1`. For 0: the first pose, faint arrows and the caption "Next: <the move>". When it becomes 1: the move once, then the second pose with an empty caption row. The breath row says "Stay here and breathe slowly" throughout. The animation stops while the figure is still, and with reduced motion the pose changes without the movement. Without `stay` nothing changes. Extend `src/figure/Figure.test.tsx`: captions and breath row for 0 and 1, in Classic and Doodle; the caption and breath rows are present in both; reduced motion shows the second pose at once.

### Screens

- [X] T009 [US1] In `src/player/PlayerScreen.tsx` (after T001, T005 and T008), following the table in [contracts/ui.md](contracts/ui.md): pass `stay` to the figure from `positionOf`; show "switch at 0:45 · side 1 of 2" in the first position and "second position · side 1 of 2" in the second (without the side part when there are no sides); show "switch at 0:45" on the ready view; show the pace as Hold; in How to, show the person's times in place of the recommended range, and the line "Hold each position instead of counting." Extend `src/player/PlayerScreen.test.tsx`: the ready view, both positions, side 2 back in the first position, How to, and a rep exercise unchanged.
- [X] T010 [US1] In `src/screens/SetView.tsx` and `src/app/app.css` (after T003): for an item where `canTime` is true, `DoseEditor` starts with a group, `aria-label` "How to do <exercise>", with Repetitions and Timed. Choosing Timed saves the starting times. Timed shows the steppers "First position" and "Second position", each with a small `<Figure frame={0 | 1}>`, and the line "Hold each position instead of counting. The switch comes after 30 s.", ending ", on each side" when per side. Repetitions removes `timed` and shows today's editor with the old numbers. The row's amount comes from `doseOf`. `.stepper` is defined twice in `app.css`: check both. Extend `src/screens/SetView.test.tsx`: no choice for a plank; Timed saves 30 and 30 for the lunge and 10 and 20 for the glute bridge; a stepper saves its own position only; the row and the set length change; back to Repetitions saves an item without `timed`.

**Checkpoint**: quickstart browser steps 1–8.

---

## Phase 4: Polish and review

- [X] T011 [P] In `AGENTS.md`, extend the layout lines: `src/sets/` with `timed.ts` (021: which versions can be done by time, and `doseOf`, which every reader of a set's amounts uses), `src/player/` with `positionOf`, and `src/figure/` with `stay`. In "Adding exercises", say that a slow two-pose repetition exercise can be done by time, so both poses should be ones a person can stay in.
- [X] T012 Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` and `npm.cmd run build`. Check the documents and the diff for personal details: the repository is public.
- [X] T013 Do all ten browser steps in [quickstart.md](quickstart.md) at 360 × 640 and 820 × 1180 with the emulators. Check for sideways scrolling, console errors and anything that moves at the switch. The sounds themselves are checked by ear by the owner. Stop the servers afterwards.
- [X] T014 Give the owner a short summary with screenshots of the amount editor and of both positions in the player. Commit, push and open the pull request only after their go-ahead. Don't merge it.

---

## Dependencies & Execution Order

- **Phase 2** blocks the story: T001 → T002 → T003.
- **Player**: T005 → T006. **Figure**: T007 → T008. Both need only T001.
- **Screens**: T009 needs T005 and T008. T010 needs T003. T004 needs T003.
- **Polish**: T011 any time after T010; T012 → T013 → T014.

## Parallel Example

```text
After T001:  T005 machine.ts · T007 geometry.ts
After T003:  T004 readers of the amounts · T010 SetView.tsx
```

## Implementation Strategy

1. **One pull request**: the story is only useful as a whole.
2. **T004 before T010**: the choice shouldn't be visible while the player still ignores it.
3. If a position can't be read in the small picture or the player (browser step 10), tell the owner
   which exercise it is. Don't add an exception to the rule without asking.
