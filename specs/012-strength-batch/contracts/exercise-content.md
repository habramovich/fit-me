# Contract: exercise content with a kettlebell

How a new exercise file asks for a kettlebell. The existing content rules in
`AGENTS.md` ("Adding exercises") and `specs/002-exercise-library-player/data-model.md` still apply.

## Equipment

Every version of a kettlebell exercise lists `'kettlebell'` (on the exercise, or on a version that
overrides it). A version that also needs a chair lists both: `['kettlebell', 'chair']`.

## Figure prop

```ts
props: { bell: { hand: 'both', hang: 'down' } }
```

| Field | Value | Meaning |
|---|---|---|
| `hand` | `'N'` / `'F'` | The near or far hand holds it (side view), or the figure's right or left (front view) |
| `hand` | `'both'` | Two hands hold the handle; the bell sits at the midpoint of the wrists |
| `hang` | `'down'` | The body of the bell hangs straight below the hand |
| `hang` | `'arm'` | The body continues along the line from elbow to wrist (press, halo) |

Rules:
- Set `bell` on every version's figure that holds the bell, including the easier and harder ones.
- Keep the wrists where a hand would hold a handle: a bell at the hands must never float away from
  the body. Look at every keyframe in `npm run render:figures` (both styles).
- A bell takes space: leave about 14 units below the wrist ('down') or along the forearm ('arm')
  inside the 250 × 180 box and above the mat top (y = 152).

## What the app does with it

- The bell follows the hand(s) through every pose, in Classic and Doodle, in thumbnails and in the
  pose strip.
- Without `kettlebell` ticked in the Profile, the planner never selects a version that lists it.
