---
description: "Tasks for session player comfort (014)"
---

# Tasks: Session player comfort

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/player-ui.md](contracts/player-ui.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic (the player
machine, cues, profile defaults), plus a few high-value component tests. Existing tests that
describe the old behaviour (`setDone` per set, rep side switches, `getReady`, `startNow`) are
rewritten, not deleted without replacement.

**Organization**: One phase per user story, in priority order. All four touch
`src/player/machine.ts` and `src/player/PlayerScreen.tsx`, so the stories run one after another,
not in parallel; each still ends in a working, shippable player.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

No setup: no new dependency or config. The branch `014-player-comfort` exists.

## Phase 2: Foundational

None: each story brings what it needs.

---

## Phase 3: User Story 1 - Done means done for rep exercises (P1) 🎯 MVP

**Goal**: One Done finishes a rep exercise, whatever its sets and sides; timed exercises unchanged.

**Independent Test**: Quickstart step 2.

- [X] T001 [US1] In `src/player/machine.ts`: rename event `setDone` to `done`; for a rep exercise in `doing`, `done` completes the exercise at once. Remove `PlayerState.set` and every use of it (`goTo`, `startSide2`, `initPlayer`). In `complete`, go to `switchSide` only when the dose is `kind: 'time'` and `perSide` and `side === 1`; a rep exercise (per side or not) goes straight to `rating` (US3 changes this later). Keep `finishEarly` timed-only.
- [X] T002 [US1] Update `src/player/machine.test.ts`: replace "advances sets on Set done, then asks for a rating" with "one Done finishes a 3-set rep exercise"; add "a per-side rep exercise ends with one Done, no Switch sides"; keep the timed per-side tests ("prompts a side switch…", "continues to side 2 by itself…") passing; drop `set` from expectations; `ignores events that do not apply` uses `done` (no effect on a timed exercise, or outside `doing`).
- [X] T003 [US1] In `src/player/PlayerScreen.tsx`: for reps the big number is `dose.reps` and the detail is the amount line from [contracts/player-ui.md](contracts/player-ui.md): `reps` + ` ${repsNote}` if any + ` per side` if `perSide` + ` · ${sets} sets` if `sets > 1` (e.g. "reps · 3 sets", "reps per side · 2 sets", "reps each direction"). The main button reads **Done** and dispatches `{ type: 'done' }`; remove the "Set done" label and the `set n of m` / `side n of 2` text for reps. Timed exercises keep "remaining", "side n of 2" and **Finish early**.
- [X] T004 [US1] Update `src/player/PlayerScreen.test.tsx`: "runs a single exercise: sets, rating, summary, saved" becomes one Done for `single:glute-bridge` (assert the detail shows its sets, e.g. "reps · 3 sets", and that no "Set done" button exists), then rating, summary, saved. Fix any other test that clicked "Set done".

**Checkpoint**: `npm.cmd test` passes; quickstart step 2 in the browser.

---

## Phase 4: User Story 2 - "Ready to start?" before every exercise (P1)

**Goal**: Every exercise opens on a ready view (figure playing, amount, equipment, Start / Skip /
Not for me); timed exercises count 3-2-1 after Start; no session time while waiting.

**Independent Test**: Quickstart steps 1, 5 and 6.

- [X] T005 [US2] In `src/player/machine.ts`: `PlayerPhase = 'ready' | 'countdown' | 'doing' | 'switchSide' | 'rating' | 'finished'`; remove `getReady`, `GET_READY_SECONDS` and the `startNow` event; add `export const COUNTDOWN_SECONDS = 3` and event `{ type: 'start' }`. `goTo` always enters `ready` with `remaining: 0`, `side: 1`, `paused: false`. `start` in `ready`: a timed dose → `countdown` with `remaining: COUNTDOWN_SECONDS`; a rep dose → `doing`. `tick` in `ready` returns the state unchanged (no `elapsed` increase). `tick` in `countdown`: `elapsed + 1`, `remaining - 1`, and at the end `doing` with `remaining = dose.seconds`. `pause`/`hidden` apply in `countdown`, `doing`, `switchSide` only. `skip` and `back` work from `ready` as from any phase. All transitions as in [data-model.md](data-model.md).
- [X] T006 [US2] Rewrite the `Get ready` describe block in `src/player/machine.test.ts` as `Ready and count-in`: every exercise starts in `ready` (timed and rep, first, next, after Skip, after Back); 100 ticks in `ready` change nothing, `elapsed` included; `start` on a timed exercise → `countdown` 3 → 2 → 1 → `doing` at full time, each countdown tick adds 1 to `elapsed`; `start` on a rep exercise → `doing`; pause/hidden stop the countdown and are ignored in `ready`; `finishEarly`/`done` are ignored in `ready` and `countdown`; side 2 of a timed per-side exercise uses Switch sides, not `ready`. Update the other tests in the file to dispatch `start` where they expect `doing` (e.g. a helper `begin(s)`), and "counts active seconds only, not paused time" to include ready time not counted.
- [X] T007 [US2] In `src/sound/cues.ts` (research R8): remove the `getReady` → `switch` rule; `tick` when `countdown` begins (prev phase not `countdown` or a different index) and on each countdown second where `remaining` drops; `start` when `doing` begins (unchanged); `chime` when a timed exercise's clock ran out on its own (prev `doing`, timed, `prev.remaining === 1`, not paused) whatever the next phase is (`rating`, `ready` of the next index, or `finished`); still no chime on Finish early; nothing when `ready` appears. Move the `finished` early return so the final chime can play. Update `src/sound/cues.test.ts`: replace "plays switch for Get ready…" with the count-in ticks then start; add chime when a hold ends straight into the next ready view and at the end of the session; "stays quiet … at the end" adjusted to the new rule; no cue on entering `ready`.
- [X] T008 [P] [US2] Move the `Equipment` label map from `src/screens/ExerciseDetail.tsx` to `src/exercises/index.ts` (export `EQUIPMENT_LABEL` typed `Record<Equipment, string>`; check it doesn't clash with `EQUIPMENT_LABEL` in `src/profile/types.ts`, which is for `HomeEquipment`: name the new one `EXERCISE_EQUIPMENT_LABEL` if needed) and import it in `ExerciseDetail.tsx`. Add `equipmentOf(exercise, version)`: the version's `equipment` if set, else the exercise's.
- [X] T009 [US2] In `src/player/PlayerScreen.tsx`, per [contracts/player-ui.md](contracts/player-ui.md): in `ready` and `countdown`, an eyebrow "Ready to start?" replaces the technique/pace tags; in `ready` show the equipment line ("Needs: Kettlebell, Mat" from `equipmentOf`, or "No equipment") and a link-style **Not for me** button that calls `setMark(exercise.id, 'notForMe')`, sets the existing notice "{name} won’t be suggested again. Undo from its page in the Library." and dispatches `skip`. Main button: **Start** (`{ type: 'start' }`) in `ready`; "Starting…" disabled in `countdown`. Big count in `ready`: reps or the full time; detail: the amount line (reps) or "per side" / "total" (timed). In `countdown`: big = `state.remaining`, detail "Get ready". The pause round button is `visibility: hidden` in `ready` (keeps its space). The figure plays in `ready` and `doing` (`playing={!state.paused && (state.phase === 'doing' || state.phase === 'ready')}`). Remove the Get ready sheet.
- [X] T010 [US2] In `src/screens/profileSections.tsx` SoundSection, change the help text to "Music suits the session: … Cues count you in after Start, chime as a countdown ends, and mark side switches." (keep the music sentence as is).
- [X] T011 [US2] Update `src/player/PlayerScreen.test.tsx`: the first exercise shows "Ready to start?", the equipment line and **Start**; Start on a timed exercise shows 3, 2, 1 (fake timers) then the clock at full time; Start on a rep exercise shows Done at once; **Not for me** calls `marksRepo.setMark` with `notForMe`, shows the notice and moves to the next exercise's ready view; replace the old Get ready / Start now tests. Existing tests that expected the exercise to be running at once must tap Start first.

**Checkpoint**: `npm.cmd test` passes; quickstart steps 1, 5, 6 in the browser.

---

## Phase 5: User Story 3 - Ask how it went only for new exercises (P2)

**Goal**: The rating sheet only after an exercise never finished before (any version, any
session, including earlier in this one); Profile choice "Ask how it went".

**Independent Test**: Quickstart step 3.

- [X] T012 [P] [US3] In `src/profile/types.ts`: add `export type AskRating = 'new' | 'all'` and `askRating: AskRating` to `Profile` (doc comment: "Ask how it went after an exercise (014): new exercises only, or every one"); `DEFAULT_PROFILE.askRating = 'new'`; in `withDefaults`, `askRating: p.askRating === 'all' ? 'all' : 'new'` (missing or unknown reads as `'new'`). `PROFILE_SCHEMA_VERSION` unchanged. Add cases to `src/profile/types.test.ts`: missing → `'new'`, `'all'` kept, `'bogus'` → `'new'`.
- [X] T013 [P] [US3] In `src/data/repo/sessions.ts`: add `export async function doneExercises(uid: string): Promise<string[]>`: `getDocs(collection(db, 'users', uid, 'sessions'))` (no filter), returning the unique `exerciseId`s of items with `outcome === 'done'` across all sessions (read items as `recentSessions` does, tolerating a missing `items`). Doc comment: read once per player open (014 research R1).
- [X] T014 [US3] In `src/player/machine.ts`: add `known: string[] | null` to `PlayerState` (`null` = ask after every exercise); `initPlayer(items, known: string[] | null = null)`; event `{ type: 'known'; ids: string[] | null }` that replaces `state.known` in any phase except `finished`; `export function asksRating(s: PlayerState): boolean`: `true` when `s.known === null`, else `true` only when the current exercise id is not in `s.known` and no other index of `s.outcomes` has `outcome: 'done'` for the same id. In `complete`, when not `asksRating`, record `{ outcome: 'done', rating: null }` and `goTo(index + 1)`; otherwise go to `rating`.
- [X] T015 [US3] Add to `src/player/machine.test.ts`: with `known: null` every finish asks; with `known` containing the exercise, Done and a timed run-out both skip the rating, record done with `rating: null` and go to the next `ready` (or `finished` on the last); a new exercise asks; the same exercise twice in one session asks only the first time; an exercise only skipped earlier in the session still asks; the `known` event switches behaviour mid-session; a timed per-side known exercise still switches sides before moving on.
- [X] T016 [US3] In `src/player/usePlayer.ts`: new parameter `askRating: AskRating` (after `uid`, before `planId`; update the call). Effect on `[uid, askRating]`: when `'all'` dispatch `{ type: 'known', ids: null }`; when `'new'` and `uid` is set, call `doneExercises(uid)` and dispatch `{ type: 'known', ids }` unless cancelled; on failure do nothing (stays `null`: ask).
- [X] T017 [US3] Thread the preference: `PlayerScreen` gets prop `askRating?: AskRating` (default `'new'`) and passes it to `usePlayer`; `SetPlayer` and `PlanPlayer` get and pass `askRating`; `src/app/Shell.tsx` passes `profile.askRating` to all three player call sites.
- [X] T018 [US3] In `src/screens/profileSections.tsx`: add `export function SessionSection({ profile, onChange }: SectionProps)`, heading "In a session" (`id="session-h"`), one `row-control` "Ask how it went" with a `Segmented` (`options: ['new', 'all']`, labels "New exercises" / "Every exercise", value `profile.askRating`, `onChange({ askRating })`), help text "After an exercise you haven’t done before, the player asks if it was too easy, just right or too hard. Your answers show in Progress." Render it right after `SoundSection` in `src/screens/Profile.tsx`.
- [X] T019 [US3] Tests: in `src/player/PlayerScreen.test.tsx` add `doneExercises` to the sessions mock (default `async () => []`); add "skips the question for an exercise done before" (mock returns `['glute-bridge']`, one Done → summary or next ready view, no "How was" dialog, `finishSession` called with `rating: null`) and "asks after every exercise with askRating all" (same mock, `askRating="all"`, the dialog appears). In `src/screens/Profile.test.tsx` add: the "Ask how it went" control shows "New exercises" selected by default and choosing "Every exercise" saves `{ askRating: 'all' }`.

**Checkpoint**: `npm.cmd test` passes; quickstart step 3 in the browser.

---

## Phase 6: User Story 4 - A player that fits the screen (P2)

**Goal**: Cues and range behind How to; the main button never moves; 360 × 640 fits with How to
closed.

**Independent Test**: Quickstart step 4.

- [X] T020 [US4] In `src/player/PlayerScreen.tsx`: `const [howTo, setHowTo] = useState(false)`, reset to `false` whenever `state.index` changes (an effect on `state.index`, or key the panel state on it). Replace the always-shown range paragraph and cues list with a **How to** button (`aria-expanded={howTo}`, `aria-controls="how-to"`, a chevron that turns when open) and, when open, a `<div id="how-to" className="player__howto">` holding "Recommended {formatRange(dose)}" and the cues list.
- [X] T021 [US4] In `src/player/player.css`: make the player exactly one screen tall (`height: 100dvh` instead of `min-height`, keeping the safe-area padding; `min-height: 0` on `.player__body`, `.player__info`, `.player__figure`) so `.player__controls` (already `margin-top: auto`) stays at the bottom; `.player__howto` takes the free space between the title and the controls with `overflow: auto` and `min-height: 0`; when the panel is open (`.player--howto` on `<main>`), the figure's SVG gets a smaller `max-height` (about 22dvh portrait, 16dvh with poses on) so the panel has room. Landscape (`min-aspect-ratio: 4/3`) keeps the figure beside the info column; the panel scrolls inside the info column. Keep the 011 rules (fixed caption rows, Paused note space) intact.
- [X] T022 [US4] Add to `src/player/PlayerScreen.test.tsx`: cues are not in the document at first; clicking How to shows "Recommended …" and the first cue and sets `aria-expanded="true"`; clicking again hides them; after moving to the next exercise the panel is closed.

**Checkpoint**: `npm.cmd test` passes; quickstart step 4 in the browser at 360 × 640.

---

## Phase 7: Polish & cross-cutting

- [X] T023 [P] Update `AGENTS.md`: the `src/player/` layout line ("pure player machine (tested): a ready view before every exercise, a 3 s count-in for timed ones after Start, one Done for rep exercises, the rating only for new exercises unless the profile asks for every one (014)"), replacing the 011 `getReady` wording.
- [X] T024 Run from PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` (format only the files you changed: `npm.cmd run format -- <files>`), `npm.cmd run build`. Fix everything; do not skip a failing test. Remove any scratch files. (No rules change, so `test:rules` is not needed.)
- [X] T025 Walk through [quickstart.md](quickstart.md) "In the browser" in a real browser (headless Chrome over CDP with the emulators, as in 012/013; scratch script in the scratchpad, not the repo) at 360 × 640, 390 × 844, 820 × 1180 portrait and 1180 × 820 landscape, poses on and off, How to open and closed. Confirm nothing scrolls at 360 × 640 with How to closed and the main button keeps its position when How to toggles (compare its bounding box). Take screenshots of the ready view (timed and rep with equipment), the count-in, a rep exercise playing, How to open, and the Profile "In a session" section.
- [X] T026 Commit, push `014-player-comfort` and open a PR against `main`. In the description: the four changes, the screen sizes checked, the decision to read all sessions once per player open (research R1), and that merging deploys to production.

---

## Dependencies & Execution Order

- US1 (T001–T004) first: it simplifies `complete` and the main button, which US2 and US3 build on.
- US2: T005 → T006, T007 (cues read the new phases), T009 → T011; T008 is independent (parallel
  with T005–T007); T010 any time.
- US3: T012 and T013 are independent of everything else ([P]); T014 needs T005 (`goTo` → `ready`)
  → T015; T016 needs T013, T014; T017 needs T012, T016; T018 needs T012; T019 needs T016–T018.
- US4: T020 → T021 → T022; needs the final PlayerScreen markup from T009 (do it after US2).
- Polish needs everything.

### Parallel opportunities

- T008 with T005–T007; T012 and T013 alongside US2; T010 and T023 any time.

## Implementation Strategy

1. US1 (one Done) is the MVP: smallest change, felt in every session.
2. US2 (ready view and count-in) next; together with US1 it covers both P1 stories.
3. US3 (ratings) and US4 (How to) after, then the browser walk-through at all sizes, then push
   and PR. The owner plays a real session on the phone preview before merging.
