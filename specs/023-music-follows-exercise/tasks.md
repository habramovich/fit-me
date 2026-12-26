# Tasks: Music follows the exercise

**Input**: Design documents from `/specs/023-music-follows-exercise/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ui.md](contracts/ui.md), [quickstart.md](quickstart.md)

**Tests**: included with the code they cover (constitution, Principle IV). The engine has no unit tests:
jsdom has no audio (research R5).

**Format**: `[ID] [P?] [Story?] Description`. `[P]` means it can run in parallel: different files, no
dependency on an unfinished task.

## Phase 1: Setup

Nothing to set up: no dependency, rule, index or setting changes.

## Phase 2: Foundational

Nothing shared to build first: story 1 is complete without the choice, and story 2 adds to it.

---

## Phase 3: User Story 1 - Livelier music for cardio, calmer for a stretch (P1) 🎯 MVP

**Goal**: The music is in the mood of the exercise on screen and moves smoothly to the next one.

**Independent Test**: browser steps 1–9 in [quickstart.md](quickstart.md).

- [X] T001 [P] [US1] In `src/sound/mood.ts`, add and export `exerciseMood(exerciseId: string | undefined): Mood`: the exercise's technique through `TECHNIQUE_MOOD`; `calm` for a missing or unknown id. `moodFor` keeps its results. Update the file's header comment. Extend `src/sound/mood.test.ts` without editing the `moodFor` tests: one exercise of each of the six techniques; every exercise in `allExercises` with technique `cardio` gives `upbeat` (SC-002); `undefined` and an unknown id give `calm`.
- [X] T002 [P] [US1] In `src/sound/engine.ts`, replace the single `playing`, `live` and `haltTimer` with one track per mood, as in plan.md, Design, Engine. A track has its mood, composer, gain node (into the existing `music` node), `nextBarAt`, scheduling timer, set of live notes and pending stop. `music` stays at `MUSIC_LEVEL`; the reverb, `duck` and limiter don't change. `playNote` and `track` work on the track they are given. `startMusic(mood)`: cancel the preview timer; fade this mood's track in over 1 s, making it if there is none and cancelling its pending stop if it is fading out; fade every other track out over 1.5 s. `stopMusic(seconds)`: fade every track out. Fading out: if the track already has a pending stop that comes sooner, leave it alone. After its fade a track clears its timer, stops its own notes, disconnects its gain and is forgotten; its composer stays in `composers`. Keep the rule in `schedule` about bars missed while audio was suspended, per track. The exported functions keep their signatures.
- [X] T003 [US1] In `src/player/PlayerScreen.tsx` (after T001), pass `exerciseMood(state.items[state.index]?.exerciseId)` to `useSessionSound` in place of the mood fixed at opening, and correct the comment there. The hook runs before the early return for an empty session, so the item may be missing. `src/player/useSessionSound.ts` and `src/player/machine.ts` should need no change. Extend "PlayerScreen sound" in `src/player/PlayerScreen.test.tsx`, with music on: a `plan` session of routine `calm` that goes from a stretch to March in place asks for `calm`, then `upbeat` when it opens; a timed next exercise has its mood on the ready view, before Start; the rating question makes no new `startMusic` or `stopMusic` call; two exercises in a row with the same mood make none either; Skip while paused starts the new exercise's mood; Back returns to the earlier one; turning music on mid-session uses the exercise on screen.

**Checkpoint**: quickstart browser steps 1–9. This can ship alone if the Sound section text changes too (Implementation Strategy, 1).

---

## Phase 4: User Story 2 - Keep one mood for the whole session (P2)

**Goal**: A choice in Profile's Sound section between music that follows each exercise and one mood for
the whole session.

**Independent Test**: browser steps 10 and 11 in [quickstart.md](quickstart.md).

- [X] T004 [US2] In `src/profile/types.ts`, add `export type MusicFollows = 'exercise' | 'session'` and `musicFollows: MusicFollows` to `Profile`, default `exercise`. In `withDefaults`, "missing or any other value reads as `exercise`". `schemaVersion` stays 1. Extend `src/profile/types.test.ts`: the default, both stored values, an unknown value. In `src/screens/profileSections.tsx`, add the "Music follows" row between "Music during sessions" and "Sound cues", with the texts of [contracts/ui.md](contracts/ui.md); the explanation follows the current choice, and the sentence about cues stays. Extend `src/screens/Profile.test.tsx`: "Each exercise" is pressed by default; picking "Whole session" saves `{ musicFollows: 'session' }` and nothing else; each choice shows its own explanation.
- [X] T005 [US2] Add `musicFollows: MusicFollows` to `SoundPrefs` in `src/sound/prefs.ts` (`exercise` in the context's default), and pass it from the profile in `src/app/Shell.tsx`, including the memo's dependencies. In `src/player/PlayerScreen.tsx` (after T003 and T004), keep `moodFor(sessionRoutine, items)` fixed when the player opens, and use it when `musicFollows` is `session`, else `exerciseMood`. Read the choice on every render, not once: the profile may load after the player opens (research R4). Add the field to the sound objects in `src/player/PlayerScreen.test.tsx`, and test there that with `session` a Calm morning plan stays `calm` through a cardio exercise with no stop or start in between.

**Checkpoint**: all browser steps in quickstart.

---

## Phase 5: Polish and review

- [X] T006 [P] In `AGENTS.md`, extend the `src/sound/` layout line: music follows the exercise on screen (`exerciseMood`) or, by the profile's `musicFollows`, keeps one mood for the session (`moodFor`); the engine has one track per mood so that two can overlap.
- [X] T007 Run `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` and `npm.cmd run build`. Check the documents and the diff for personal details: the repository is public.
- [X] T008 Do the browser steps in [quickstart.md](quickstart.md) at 360 × 640 and 820 × 1180 with the emulators. Check for console errors and sideways scrolling. What can only be heard is for the owner: say plainly which steps were not checked by ear. Stop the servers afterwards.
- [X] T009 Give the owner a short summary with a screenshot of the Sound section, and offer a preview channel so that they can listen on their phone (SC-003). Deploy the preview, commit, push and open the pull request only after their go-ahead. Don't merge it.

---

## Dependencies & Execution Order

- **Story 1**: T001 → T003. T002 is independent of both, but the changes sound cut off until it is done.
- **Story 2**: T004 → T005; T005 also needs T003.
- **Polish**: T006 any time after T005; T007 → T008 → T009.

## Parallel Example

```text
At the start:  T001 mood.ts · T002 engine.ts · T004 the choice in Profile
```

## Implementation Strategy

1. **One pull request**, story 1 first. If story 1 ships alone, the text in the Sound section must still
   change to the "Each exercise" sentence (FR-007).
2. **T002 is the risky one**: it has no tests and rewrites how music starts and stops. Listen to pause,
   resume, finish and Profile's samples as well as the changes of mood.
3. If the owner finds a change unpleasant, adjust the fade times first, within the 3 seconds of FR-004.
