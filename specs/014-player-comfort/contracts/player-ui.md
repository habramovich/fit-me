# Contract: player screen and Profile choice

## Player, by phase

| Area | `ready` | `countdown` (timed) | `doing` reps | `doing` timed | `switchSide` |
|---|---|---|---|---|---|
| Eyebrow above title | "Ready to start?" | none | none | none | none |
| Figure | plays (demonstration) | still | plays | plays | still |
| Big count | reps, or full time | 3, 2, 1 | reps | clock | clock (side 2 full time) |
| Count detail | amount line (below) | "Get ready" | amount line | "remaining" / "side 1 of 2" | "side 2 of 2" |
| Status line (one shared line under the title) | "Needs: Kettlebell, Mat" or "No equipment" | technique and pace tags | technique and pace tags | technique and pace tags | tags |
| How to | toggle, closed | toggle | toggle | toggle | toggle |
| Round buttons | Back · (pause hidden, keeps its space) · Skip | Back · Pause · Skip | Back · Pause · Skip | Back · Pause · Skip | as today (sheet) |
| "Not for me" | link-style button beside How to | hidden | hidden | hidden | hidden |
| Main button | **Start** | "Starting…" (disabled) | **Done** | **Finish early** | sheet "Start other side now" (unchanged) |

Amount line (reps): `reps` + ` ${repsNote}` if any + ` per side` if per side + ` · ${sets} sets` if
sets > 1. Examples: "reps · 3 sets", "reps per side · 2 sets", "reps each direction". Timed in
`ready`: "per side" if per side, else "total".

Equipment: the version's equipment if it lists any, else the exercise's; labels as on the
exercise page (shared label map, moved out of `ExerciseDetail.tsx`).

"Not for me": sets the mark `notForMe`, shows the toast "{name} won't be suggested again. Undo
from its page in the Library.", records the exercise as skipped and moves on.

## How to

- A button "How to" with a chevron, `aria-expanded`, `aria-controls` the panel.
- Panel: "Recommended {range}" then the cues list.
- Closed at every new exercise (and on Back); open/closed is not saved.
- With the panel closed, a 360 × 640 portrait screen shows top bar, figure, title, count, How to
  and all controls without scrolling. Opening it never moves the main button; the panel scrolls
  inside its space if long.

## Rating sheet

Unchanged look. Appears only when `asksRating` (see data model). Recorded as before.

## Profile

A new section **In a session**, after Sound:

| Control | Options | Saves |
|---|---|---|
| "Ask how it went" (segmented) | "New exercises" / "Every exercise" | `askRating: 'new' \| 'all'` |

Help text: "After an exercise you haven't done before, the player asks if it was too easy, just
right or too hard. Your answers show in Progress."

Sound section text: "Cues count you in after Start, chime as a countdown ends, and mark side
switches."
