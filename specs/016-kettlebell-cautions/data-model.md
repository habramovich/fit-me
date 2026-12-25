# Data Model: Kettlebell batch 9, Take care notes, strap and blocks

All exercise data is static, in the repo. The only stored data that changes is the values allowed
in the profile's equipment list (additive; no schema version change, no rules change).

## Exercise (`src/exercises/types.ts`)

| Field | Change | Rule |
|---|---|---|
| `caution` | **new**, `string`, required | 1–2 sentences, 20–180 characters, see [contracts/take-care.md](contracts/take-care.md) |
| `batch` | — | `9` for the ten new exercises |

## Version

| Field | Change | Rule |
|---|---|---|
| `caution` | **new**, `string`, optional | Replaces the exercise's note for this version; same length rule |
| `steps`, `cues` | rule | Contain no safety wording: nothing matching `/\b(pain|painful|pinch|pinches|stop if)\b/i` |

`cautionOf(exercise, version) = version.caution ?? exercise.caution`.

## Equipment

`'none' | 'mat' | 'chair' | 'wall' | 'band' | 'kettlebell' | 'strap' | 'block'`

| Value | Profile label | Exercise label |
|---|---|---|
| `strap` | Yoga strap | Yoga strap |
| `block` | Yoga blocks | Yoga blocks |

`HomeEquipment` follows. Profile defaults stay `['mat', 'chair', 'wall']`.

## Props.bell (figure)

```ts
type BellHand = 'N' | 'F' | 'both' | 'back'
bell?: {
  hand: 'N' | 'F' | 'both'
  hang: 'down' | 'arm'
  /** One per keyframe; overrides `hand`. 'back' = both hands behind the body (drawn behind). */
  at?: BellHand[]
}
```

Rule: when `at` is set, `at.length === keyframes.length`.

## PlayerState (`src/player/machine.ts`)

| Field | Change | Meaning |
|---|---|---|
| `known` | meaning narrowed | Exercises finished in earlier sessions; `null` until read (or if the read fails) |
| `askAll` | **new**, `boolean` | The person asks for a rating after every exercise (`askRating: 'all'`) |

Pure rules:
- `isFirstTime(s)`: `known === null`, or the current exercise is neither in `known` nor done earlier
  in this session.
- `asksRating(s) = s.askAll || isFirstTime(s)` (same results as 014 for both choices).

## The ten new exercises

All `strength` unless noted, intensity `moderate`, phases `['main']` unless noted. Every version
needs a kettlebell. `worksAreas` lists the primary area first.

| id | Name | Level | Position | Equipment | Works (primary first) | Loads | Tags | Versions |
|---|---|---|---|---|---|---|---|---|
| `suitcase-carry` | Suitcase carry | beginner | standing | kettlebell | core, upperBack, arms, glutes | lowerBack | — | easier, harder |
| `kickstand-deadlift` | Kickstand deadlift | beginner | standing | kettlebell | glutes, hamstrings, lowerBack, core | lowerBack | boneLoading | easier, harder |
| `single-leg-deadlift` | Single-leg deadlift | intermediate | standing | kettlebell | hamstrings, glutes, ankles, core | lowerBack, ankles | balance, boneLoading | easier (+chair) |
| `half-kneeling-press` | Half-kneeling press | beginner | kneeling | kettlebell, mat | shoulders, arms, core, upperBack | shoulders, knees | — | easier |
| `floor-press` | Floor press | beginner | lying | kettlebell, mat | chest, arms, shoulders | shoulders | — | easier |
| `goblet-reverse-lunge` | Goblet reverse lunge | beginner | standing | kettlebell | quads, glutes, hamstrings, core | knees | boneLoading, balance | easier (+chair), harder |
| `kettlebell-pullover` | Kettlebell pullover | beginner | lying | kettlebell, mat | upperBack, shoulders, chest, core | shoulders | — | easier |
| `around-the-world` | Around the world | beginner | standing | kettlebell | core, shoulders, arms | — | — | easier; **mobility**, phases warmup, main |
| `kettlebell-windmill` | Kettlebell windmill | intermediate | standing | kettlebell | core, shoulders, hamstrings, hips | shoulders, lowerBack | — | easier |
| `half-get-up` | Half get-up | intermediate | lying | kettlebell, mat | shoulders, core, arms | shoulders, wrists | — | easier |

Versions, notes and figure views are described in [spec.md](spec.md) FR-006 and
[research.md](research.md) R7–R9; doses are set in tasks inside the library's rules.

## The seven existing kettlebell exercises

Each gains `harder` as in [research.md](research.md) R8, and all seven get a `caution`.
