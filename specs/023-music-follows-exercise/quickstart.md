# Quickstart: checking that music follows the exercise

## Automated

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

| Check | Covers |
|---|---|
| `exerciseMood` for all six techniques, and every cardio exercise in the library is Upbeat | FR-001, SC-002 |
| A Calm morning plan with a cardio exercise asks for Upbeat when it opens | FR-002, FR-003 |
| The rating question keeps the mood; the ready view already has the new one | FR-003 |
| The same mood twice doesn't stop or start the music | FR-004 |
| With `session`, the mood never changes; `moodFor` tests pass unedited | FR-005, SC-004 |
| `musicFollows` missing or unknown reads as `exercise` | FR-006 |

## In a browser, with sound

`npm run emulators`, then `npm run dev`. Make a set: a stretch, March in place, a strength exercise,
another strength exercise, a stretch.

| # | Do | Expect |
|---|---|---|
| 1 | Play the set with music on | Calm, Upbeat, Steady, Steady, Calm, each as its exercise opens |
| 2 | Listen to each change | An overlap without a click or gap, done within 3 seconds |
| 3 | Go from one strength exercise to the next | The music carries on untouched |
| 4 | Tap Skip and Back quickly several times | One mood left within 3 seconds |
| 5 | Pause right after a change | Silence in under a second; resume brings the new mood |
| 6 | Finish early right after a change | Everything fades out |
| 7 | Let a cue play during a change | The cue is clear |
| 8 | Turn music off and on during March in place | Comes back Upbeat |
| 9 | Profile: tap Calm, then Upbeat under Hear a sample | One fades into the other, then it stops |
| 10 | Profile: Whole session, play the set again | One mood throughout; the text under the card changes |
| 11 | Profile at 360 × 640 | The new row fits without sideways scrolling |

The owner listens on their own phone too, on a preview channel, before the merge (SC-003).
