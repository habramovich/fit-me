# Data model: Session player comfort

## Profile (stored, `users/{uid}.profile`)

| Field | Type | Default | Notes |
|---|---|---|---|
| `askRating` | `'new' \| 'all'` | `'new'` | New. "Ask how it went": after new exercises only, or after every exercise. Missing or unknown reads as `'new'` in `withDefaults`. Saved with the existing merge write; `PROFILE_SCHEMA_VERSION` unchanged (additive). |

No other stored data changes. Sessions keep their shape: an exercise finished without the
question is saved as `{ outcome: 'done', rating: null }`, as "Skip next time" already is.

## Player state (in memory, `src/player/machine.ts`)

```text
PlayerPhase = 'ready' | 'countdown' | 'doing' | 'switchSide' | 'rating' | 'finished'
```

`getReady` is removed. `PlayerState.set` is removed.

| Field | Change | Meaning |
|---|---|---|
| `known` | new: `string[] \| null` | Exercise ids finished in earlier sessions. `null`: ask after every exercise (preference `'all'`, or history not loaded yet). |
| `remaining` | meaning widened | Seconds left in `countdown`, `doing` (timed) or `switchSide`; `0` in `ready`. |

### Events

| Event | Change | Effect |
|---|---|---|
| `start` | new | `ready` → `countdown` (timed, 3 s) or `doing` (reps). |
| `done` | renamed from `setDone` | Reps in `doing`: complete the exercise. |
| `known` `{ ids: string[] \| null }` | new | Replaces `state.known`. |
| `startNow` | removed | (3 s countdown, no skip) |
| `finishEarly`, `continueSide`, `rate`, `skip`, `back`, `pause`, `resume`, `hidden`, `tick` | unchanged names | See transitions. |

### Transitions

```text
goTo(i)            → ready (remaining 0, side 1), or finished past the end
ready      start   → countdown (timed, remaining 3) | doing (reps)
ready      tick    → unchanged (elapsed not increased)
ready      skip    → outcome skipped, goTo(i+1)
countdown  tick    → remaining-1, elapsed+1; at the end → doing (remaining = dose.seconds)
doing      tick    → timed: remaining-1, elapsed+1; at 0 → complete
doing      done    → reps: complete
doing      finishEarly → timed: complete
complete           → timed per-side side 1: switchSide (5 s)
                     else asksRating ? rating : outcome done/null, goTo(i+1)
switchSide tick / continueSide → doing side 2 (unchanged)
rating     rate    → outcome done/rating, goTo(i+1) (unchanged)
any        back    → goTo(i-1) (no-op on the first)
countdown|doing|switchSide  pause|hidden → paused
```

`asksRating(s)`: `s.known === null` or (`!s.known.includes(id)` and no `done` outcome for `id` at
another index of `s.outcomes`).

`elapsed` grows on ticks in `countdown`, `doing`, `switchSide` and `rating`, never in `ready`
(FR-006, SC-005).
