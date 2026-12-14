# Implementation Plan: Session player comfort

**Branch**: `014-player-comfort` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/014-player-comfort/spec.md`

## Summary

Four slices, all in the player and its sound cues, plus one Profile choice:

- **US1**: a rep exercise ends with one `done`; the set counter and rep side switches go.
- **US2**: a `ready` phase before every exercise (the player screen itself, figure playing,
  amount, equipment, Start / Skip / Not for me), then a 3 s `countdown` for timed exercises. It
  replaces 011's automatic 5 s `getReady`. No session time while waiting.
- **US3**: the rating sheet only after an exercise never finished before, judged from all past
  sessions read once when the player opens; Profile choice `askRating` ('new' default / 'all').
- **US4**: cues and recommended range behind a How to toggle; the player is one screen tall with
  the main button fixed at the bottom.

No new collection, no rules change, no dependency. One additive profile field.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: `users/{uid}.profile.askRating` (additive, merge write, no schema bump). Sessions are
read in full once per player open for US3 ([research R1](research.md)); their shape is
unchanged.

**Testing**: Vitest + React Testing Library: machine transitions, `asksRating`, cues, profile
defaults, PlayerScreen flows, Profile choice. No rules tests needed (no rules change).

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: the ready screen appears instantly; the history read never blocks the
player (it asks until the list arrives)

**Constraints**: works offline (history from cache); 360 × 640 portrait fits without scrolling
with How to closed; the main button never moves while How to opens or closes

**Scale/Scope**: about 10 files touched (machine, usePlayer, PlayerScreen, player.css, cues,
sessions repo, profile types, profileSections, Profile, Shell, SetPlayer, PlanPlayer, shared
equipment labels) and their tests

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and checklist; the owner's answers are in the spec's Input. |
| II. Smallest Useful Slice | Pass | US1 and US4 ship alone; US2 alone; US3 needs US2 for "Not for me" (noted in the spec's checklist). |
| III. Simplicity / YAGNI | Pass | No stored "done" list (derived from sessions); the preference is a prop, not a context; `set` state removed rather than kept unused. |
| IV. Test What Matters | Pass | The machine (every transition in data-model.md), `asksRating`, cues and profile defaults are unit-tested; a few PlayerScreen and Profile component tests; layout checked in a real browser. |
| V. Private & Synced | Pass | Reads only the person's own sessions; the choice lives in their synced profile; no rules change. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for the reasoning, [data-model.md](data-model.md) for state and
transitions, [contracts/player-ui.md](contracts/player-ui.md) for what each phase shows.

**Machine** (`src/player/machine.ts`, pure)
- Phases `ready | countdown | doing | switchSide | rating | finished`; `COUNTDOWN_SECONDS = 3`;
  `GET_READY_SECONDS` and `startNow` removed; `setDone` renamed `done`; `set` removed.
- `goTo` always enters `ready`; `start` leaves it; ticks in `ready` change nothing.
- `complete`: switch sides only for timed per-side side 1; otherwise `asksRating` → `rating`, or
  record `done`/`null` and `goTo` next.
- `known: string[] | null` in state, `initPlayer(items, known = null)`, event `known`.
- `pause`/`hidden` apply in `countdown`, `doing`, `switchSide`.

**Hook** (`src/player/usePlayer.ts`): new parameter `askRating`. When `'new'`, call
`doneExercises(uid)` once and dispatch `known`; when `'all'` dispatch `known: null`. A failed read
leaves `null`.

**Repo** (`src/data/repo/sessions.ts`): `doneExercises(uid): Promise<string[]>`, reading every
session (no filter), returning unique ids with outcome `done`.

**Screen** (`src/player/PlayerScreen.tsx`, `player.css`): per the UI contract. Ready view in
place; "Not for me" uses `setMark` + existing notice + `skip`; the Get ready sheet goes; amount
line for reps; How to toggle (state reset on `state.index` change); one-screen layout
(`height: 100dvh`, flex children `min-height: 0`, panel `overflow: auto`, smaller figure while
open; landscape keeps the side-by-side layout). New prop `askRating` (default `'new'`), passed by
`Shell` directly and through `SetPlayer` / `PlanPlayer`.

**Equipment labels**: the `Equipment` label map moves from `ExerciseDetail.tsx` to
`src/exercises` (shared by the exercise page and the player).

**Cues** (`src/sound/cues.ts`): per research R8.

**Profile** (`src/profile/types.ts`, `src/screens/profileSections.tsx`, `src/screens/Profile.tsx`):
`askRating` with default and `withDefaults`; a new "In a session" section after Sound; Sound help
text updated.

**Docs**: `AGENTS.md` player line ("a ready screen before every exercise, a 3 s count-in for timed
ones (014)"; rating only for new exercises).

## Project Structure

### Documentation (this feature)

```text
specs/014-player-comfort/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── player-ui.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── player/
│   ├── machine.ts             # ready, countdown, done, known, asksRating (+ machine.test.ts)
│   ├── usePlayer.ts           # askRating, loads doneExercises
│   ├── PlayerScreen.tsx       # ready view, amount line, How to, Not for me (+ test)
│   ├── player.css             # one-screen layout, How to panel
│   ├── SetPlayer.tsx          # askRating prop
│   └── PlanPlayer.tsx         # askRating prop
├── sound/cues.ts              # countdown ticks, chime on auto-complete (+ cues.test.ts)
├── data/repo/sessions.ts      # doneExercises
├── exercises/                 # shared equipment labels
├── profile/types.ts           # askRating (+ test)
├── screens/
│   ├── profileSections.tsx    # In a session section, Sound text
│   ├── Profile.tsx            # section added (+ test)
│   └── ExerciseDetail.tsx     # uses shared labels
└── app/Shell.tsx              # passes askRating
AGENTS.md
```

**Structure Decision**: the existing single Vite project; no new modules beyond a shared label map.

## Complexity Tracking

No violations.
