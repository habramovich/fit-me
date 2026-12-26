# Implementation Plan: Music follows the exercise

**Branch**: `023-music-follows-exercise` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/023-music-follows-exercise/spec.md`

## Summary

The player works out the mood from the exercise on screen instead of once for the session. The sound
engine learns to overlap two moods, because today a change of mood cuts the old music off. A new
profile choice, `musicFollows`, keeps the present behaviour for those who want it.

No new screen, collection or dependency. No change to the security rules.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Web Audio is built into the browser)

**Storage**: the `profile` map in `users/{uid}` gains an optional `musicFollows`. Profile
`schemaVersion` stays 1.

**Testing**: Vitest + React Testing Library; the engine's sound is checked by ear (009)

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: at most one track per mood, and only one playing outside a change

**Constraints**: works offline; pausing still silences everything in 0.3 s; the player machine doesn't
change

**Scale/Scope**: no new module, 7 changed source files

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and its checklist are complete. |
| II. Smallest Useful Slice | Pass | Story 1 can ship alone; story 2 adds the choice. |
| III. Simplicity / YAGNI | Pass | Reuses the moods, their technique table and the composers. No new layer. |
| IV. Test What Matters | Pass | The mood rule and profile default are unit-tested. Player tests check which mood is asked for and when; a Profile test covers the choice. |
| V. Private & Synced | Pass | One field in the person's own profile. Music is still made on the device. |

Re-checked after design: still passes. Nothing for Complexity Tracking.

## Design

Reasons are in [research.md](research.md), the field in [data-model.md](data-model.md), and screen texts
in [contracts/ui.md](contracts/ui.md).

**Mood** (`src/sound/mood.ts`)
- `exerciseMood(exerciseId)`: the mood of the exercise's technique; Calm for an unknown or missing id.
- `moodFor` stays as it is, for the whole-session choice.

**Player** (`src/player/PlayerScreen.tsx`)
- The session's mood is still fixed when the player opens. The mood passed to `useSessionSound` is that
  one when `musicFollows` is `session`, else `exerciseMood` of the item at `state.index`.
- `state.index` moves only when the next exercise opens, so the ready view, side changes and the rating
  question need no special handling. `useSessionSound` and the reducer don't change.

**Engine** (`src/sound/engine.ts`)
- One track per mood in place of the single `playing`: its own gain, timer, next bar, live notes and
  pending stop. Tracks feed the existing `music` node, which now stays at `MUSIC_LEVEL`; the reverb, the
  dip under cues and the limiter are unchanged. `playNote` gets the track to play into.
- `startMusic(mood)` fades that mood's track in over 1 s, creating it or reviving it if it is still
  fading out, and fades every other track out over 1.5 s.
- `stopMusic(seconds)` fades every track out. A fade already under way may be shortened, never
  lengthened, so quick skips can't keep an old mood alive.
- After its fade a track stops its own notes and timer and disconnects. The composer is kept, so a mood
  carries on where it left off.

**Choice** (`src/profile/types.ts`, `src/sound/prefs.ts`, `src/app/Shell.tsx`,
`src/screens/profileSections.tsx`)
- `Profile.musicFollows: 'exercise' | 'session'`, default `exercise`, passed on in `SoundPrefs`.
- A row in the Sound section, and an explanation that matches the choice.

**Docs**: `AGENTS.md` layout lines for `src/sound/`.

## Project Structure

### Documentation (this feature)

```text
specs/023-music-follows-exercise/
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
├── sound/
│   ├── mood.ts                  # exerciseMood (+ mood.test.ts)
│   ├── engine.ts                # a track per mood
│   └── prefs.ts                 # musicFollows
├── player/PlayerScreen.tsx      # which mood (+ PlayerScreen.test.tsx)
├── profile/types.ts             # musicFollows (+ types.test.ts)
├── app/Shell.tsx                # passes it on
└── screens/profileSections.tsx  # the choice and text (+ Profile.test.tsx)
AGENTS.md
```

**Structure Decision**: the existing single Vite project, no new modules.

**Operations**: merging deploys the app only. No rules, index, setting or data change.

## Complexity Tracking

No violations.
