# Implementation Plan: Do a repetition exercise by time

**Branch**: `021-timed-positions` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/021-timed-positions/spec.md`

## Summary

A set item can carry two times, one for each position. Its repetitions stay underneath, so switching
back loses nothing. When the set is shown, measured or played, the two times become an ordinary timed
amount with a switching point. The player already knows how to run a timed exercise with sides,
countdown, pause and ratings. It only learns where the switch is, and the figure learns to stay in one
position and move to the other on request.

No new screen, collection, dependency or content change. No change to the security rules.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: items in `users/{uid}/sets/{id}` gain an optional `timed`. Set `schemaVersion` stays 1.

**Testing**: Vitest + React Testing Library

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: a figure staying in a position doesn't redraw every frame, as for holds today

**Constraints**: works offline; the player's layout doesn't jump at the switch; everything not
switched to Timed is unchanged (FR-006)

**Scale/Scope**: 1 new module, about 9 changed files

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and its checklist are complete. |
| II. Smallest Useful Slice | Pass | One story, saved sets only, one switch per side. |
| III. Simplicity / YAGNI | Pass | Qualifying exercises follow from existing data. The player reuses its timed path: no new state or phase. |
| IV. Test What Matters | Pass | The rule, times, switching point, cue and figure phases are pure and unit-tested. Component tests cover the set screen and the player. |
| V. Private & Synced | Pass | The times are saved in the person's own set. An older app version ignores and keeps them. |

Re-checked after design: still passes. Nothing for Complexity Tracking.

## Design

Reasons are in [research.md](research.md), shapes in [data-model.md](data-model.md), and screen texts in
[contracts/ui.md](contracts/ui.md).

**Timed items** (`src/sets/timed.ts`, new, pure)
- `canTime(exercise, version)`: whether a version qualifies.
- `startingTimes(exercise)`: 10 and 20 for strength, else 30 and 30.
- `doseOf(item, exercise)`: the amount to show, measure and play. A timed item that qualifies gives a
  time dose with `switchAt`; anything else gives `item.dose` itself.
- `withTimed(items, index, timed | null)`, `stepTimed(timed, which, ±1)`: editing.

**Amounts** (`src/exercises/types.ts`, `src/exercises/index.ts`)
- `TimeDose.switchAt?`: seconds in the first position.
- `formatDose` gives "30 + 45 s per side"; `formatRange` gives the person's own times, as there is no
  recommended range. `estimateSeconds` works as it is.

**Set screen** (`src/screens/SetView.tsx`)
- The amount editor of a qualifying item starts with a Repetitions / Timed choice. Timed shows two
  steppers, each with the pose drawn small (`<Figure frame>`), and one line of explanation.
- The row's amount comes from `doseOf`.

**Readers of a set's amounts**: `src/sets/minutes.ts`, `src/sets/freshen.ts` (time of an item) and
`src/player/SetPlayer.tsx` use `doseOf` in place of `item.dose`.

**Player** (`src/player/machine.ts`, `src/player/PlayerScreen.tsx`)
- `positionOf(state)`: 1 or 2, worked out from the clock; null without a switching point. The reducer
  doesn't change.
- The screen passes the position to the figure, says when the switch comes, and shows the pace as Hold.

**Figure** (`src/figure/geometry.ts`, `src/figure/Figure.tsx`)
- New prop `stay?: 0 | 1`: the key pose to stay in. Going from 0 to 1 plays the move between them once.
  Pure `stayPhaseAt(elapsed, stay)` gives the phase.
- In the first position the caption reads "Next: …" with faint arrows, as between repetitions today.
  In the second there is no caption. The breath row says to stay, not to breathe with each move.

**Sound** (`src/sound/cues.ts`): ticks in the last three seconds of the first position, then the
existing `switch` cue at the change.

**Docs**: `AGENTS.md` layout lines for `timed.ts`, `switchAt` and `stay`.

## Project Structure

### Documentation (this feature)

```text
specs/021-timed-positions/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── types.ts                 # TimeDose.switchAt
│   └── index.ts                 # formatDose, formatRange
├── sets/
│   ├── edit.ts                  # SetItem.timed
│   ├── timed.ts                 # new (+ timed.test.ts)
│   ├── minutes.ts               # doseOf
│   └── freshen.ts               # doseOf
├── figure/
│   ├── geometry.ts              # stayPhaseAt (+ geometry.test.ts)
│   └── Figure.tsx               # stay (+ Figure.test.tsx)
├── player/
│   ├── machine.ts               # positionOf (+ machine.test.ts)
│   ├── SetPlayer.tsx            # doseOf
│   └── PlayerScreen.tsx         # position, texts (+ PlayerScreen.test.tsx)
├── sound/cues.ts                # ticks and switch (+ cues.test.ts)
├── screens/SetView.tsx          # the choice and steppers (+ SetView.test.tsx)
└── app/app.css                  # the pose beside a stepper
AGENTS.md
```

**Structure Decision**: the existing single Vite project, with one new pure module.

**Operations**: merging deploys the app only. No rules, index, setting or data change.

## Complexity Tracking

No violations.
