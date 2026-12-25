# Contract: kettlebell content, batch 9

Extends [012's contract](../../012-strength-batch/contracts/exercise-content.md); everything there
still applies (every version needs `kettlebell`, `bell` on every version's figure, room for the bell
in the 250 × 180 box).

## Passing the bell between hands

```ts
props: {
  bell: { hand: 'N', hang: 'down', at: ['N', 'both', 'F', 'back'] },
}
```

| `at[i]` | The bell in keyframe `i` |
|---|---|
| `'N'` / `'F'` | In that hand (in side view the far hand's bell is drawn behind the body; in front view both hands are in front) |
| `'both'` | At the midpoint of the wrists, in front of the body |
| `'back'` | At the midpoint of the wrists, behind the body (drawn before it) |

- `at` has one entry per keyframe; `hand` is ignored when `at` is set.
- Between keyframes the bell moves straight from one anchor to the next; it changes from behind to
  in front halfway through the move.
- Put the wrists where they would hold the handle in every keyframe: the bell is drawn at the
  hand, so a wrist far from the path shows a floating bell.

## Views (to be confirmed on the rendered figures)

| Exercise | View | Bell |
|---|---|---|
| Suitcase carry | front | `N`, down |
| Kickstand deadlift | side | `both`, down |
| Single-leg deadlift | side, lifted leg near | `N`, down |
| Half-kneeling press | side or front | `N`, arm |
| Floor press | side, lying, head left | `N`, arm (easier `both`) |
| Goblet reverse lunge | side | `both`, down, at the chest as in Goblet squat |
| Kettlebell pullover | side, lying | `both`, arm |
| Around the world | front, with a `ring` at the waist | `at` per keyframe |
| Kettlebell windmill | front | `N`, arm, overhead (easier: `F`, down) |
| Half get-up | side, lying, head left | `N`, arm, vertical |

If a figure can't show the move clearly in up to four key poses, raise it at owner review (spec
Assumptions); don't add a fifth pose.
