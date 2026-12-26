# Contract: screens and sound

## Set screen, amount editor

For a qualifying item:

```text
[Repetitions] [Timed]             (group, aria-label "How to do <exercise>")

Timed:
(pose 1)  First position    − 30 s +
(pose 2)  Second position   − 45 s +
Hold each position instead of counting. The switch comes after 30 s.
```

- Repetitions shows the editor as it is today.
- The line under the steppers ends with ", on each side" for exercises done per side.
- Any other item has no choice.
- The item's row reads "30 + 45 s per side".

## Player

| Part | First position | Second position |
|---|---|---|
| Clock | time left for both positions | the same clock |
| Beside it | "switch at 0:45 · side 1 of 2" | "second position · side 1 of 2" |
| Figure | stays in the first pose, faint arrows, "Next: <the move>" | moves there in 1.5 s, then stays; no caption |
| Breath row | "Stay here and breathe slowly" | the same |
| Pace tag | Hold | Hold |

- The ready view shows the full time and "switch at 0:45" (with "per side" where it has sides).
- How to shows "30 s, then 45 s per side" where the recommended range normally is.
- With reduced motion the figure changes pose without the movement.
- Nothing changes place at the switch.

## Sound cues (when on)

| Moment | Cue |
|---|---|
| last 3 seconds of the first position | tick, as at the end of a timed exercise |
| the switch | the change-of-side sound |
| end of a side, end of the exercise | unchanged |
