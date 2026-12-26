# Quickstart: checking the order of exercises

## Before changing the planner

Save the plans the current code makes, to compare with later (FR-012): every session type and focus, 10,
20 and 45 minutes, several profiles without cardio picks, at least 14 days. Keep the file outside the
repository. Compare each part ignoring the order: the exercises, versions and amounts must be the same.

## Automated

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Run Vitest from PowerShell, not Git Bash.

| Check | Covers |
|---|---|
| 200 days per session type, several lengths and profiles: every part follows the order | SC-001, SC-004, US5 |
| Strength keeper, 30 minutes, all equipment: at most 2.5 changes of place on average | SC-002 |
| The same plans, every swap, and every idea in Try something new: no cardio in a cool-down, also with a Cool-down pick on cardio | SC-003 |
| Calm morning with a gentle cardio exercise added to the library, also picked for Warm-up: none in the warm-up | FR-007 |
| 30 days of one session without cardio: more than one place comes first | SC-005 |
| Same exercises and amounts as the saved plans | SC-006, FR-012 |
| 10 swaps in a row on one exercise: the order still holds and the others keep theirs | FR-008, FR-009 |
| A kept plan in the old order: a swap changes only that position | FR-009 |
| An added suggestion lands beside its place, and nothing else moves | FR-010 |

## In a browser

`npm run emulators`, then `npm run dev`. Use 360 × 640 and 820 × 1180. The full rules are in
[contracts/ordering.md](contracts/ordering.md).

| # | Do | Expect |
|---|---|---|
| 1 | Plan a 30-minute Strength keeper | Main goes place by place; stretches last in a block |
| 2 | Reshuffle several times | Still place by place; the first place changes now and then |
| 3 | Plan a 30-minute Desk break and reshuffle until it has cardio in Main | One cardio block, after 1–3 exercises |
| 4 | Swap a wall exercise twice | Wall exercises again, in the same position |
| 5 | Swap a cool-down exercise ten times | Never cardio |
| 6 | Open March in place | "I like this as" offers Warm-up and Main only |
| 7 | Save a plan as a set, open Try something new and accept an Add | It lands beside others in the same place, or at the end of its part; Undo restores the set |
| 8 | Start the plan | The player follows the same order |
