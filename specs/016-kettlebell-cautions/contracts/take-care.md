# Contract: Take care notes

Every exercise has `caution`; a version may override it. This contract is for whoever writes
exercise content, now and in later batches.

## Writing

- One or two sentences, 20–180 characters. It must fit the player's How to on a phone.
- Order: **when to skip or stop** → **one thing to watch** → optionally **how to make it easier**.
- Second person, plain words, the same voice as the steps. No diagnosis, no medical terms the
  person must look up, no "consult your doctor" on every exercise.
- Name the body part: "Skip it if your front knee hurts", not "Skip if painful".
- Gentle exercises still get one, kept short: "Move only as far as feels easy; keep the circles
  small if your ankle is stiff."
- Only use a version note when the risk is different from the exercise's (e.g. harder row: no
  chair, so the lower back works harder).
- Steps and cues no longer carry safety wording; the library test rejects
  `/\b(pain|painful|pinch|pinches|stop if)\b/i` in them.

Examples:

| Exercise | Take care |
|---|---|
| Kettlebell press | Skip it if lifting your arm overhead hurts your shoulder. Keep your ribs down; don't arch your lower back. |
| Kettlebell swing | Learn the deadlift first. Stop if your lower back, not your hips, does the work; swing lower or use the easier version. |
| Forward fold | Bend your knees as much as you need and roll up slowly; come up gently if you feel light-headed. |
| Chair dip | Stop if the front of your shoulders pinches; dip less deep. Use a chair that can't slide. |

## Where it shows

| Place | What |
|---|---|
| Exercise page | A "Take care" note under How to (the steps), for the selected version |
| Player, How to panel | "Take care" first, then the range and cues |
| Player, first time | How to starts open for an exercise the person has never finished before |
| Review page (`#/review`) | Under each version's cues |
