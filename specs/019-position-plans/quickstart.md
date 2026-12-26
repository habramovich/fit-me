# Quickstart: checking position plans

## Before changing the planner

Save the plans the current code makes, to compare with later (FR-011): every session type and focus, 10,
20 and 45 minutes, several profiles, at least 14 days. Keep the file outside the repository.

## Automated

```powershell
npm.cmd test
npm.cmd run test:rules     # needs Java 21
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

| Check | Covers |
|---|---|
| At least 200 plans per offered combination, for several profiles, then swaps: all in position | SC-001, FR-003, FR-007 |
| 5, 10, 15 and 20 minutes with a mat, chair and wall: none cut short | SC-002 |
| Any position equals no position, and equals the saved plans | SC-003, FR-011 |
| No version harder than the usual one | SC-004 |
| Combinations that aren't offered can't make a plan, and offered ones can | US2 |
| Focus and position together: the note appears and the position holds | FR-006 |

## In a browser

`npm run emulators`, then `npm run dev`. Use 360 × 640 and 820 × 1180.

| # | Do | Expect |
|---|---|---|
| 1 | Open Today | Position after Focus, Any position selected, no sideways scrolling |
| 2 | Strength keeper, Core, Standing only, 20 min, then Plan | Title names both; every exercise is standing |
| 3 | Swap three exercises, then Reshuffle | Still all standing |
| 4 | Go back to Today | The card shows the position; Review opens the same plan; Start plays it |
| 5 | Plan the same without a position, then open the standing one again | Two separate plans, both unchanged |
| 6 | Save the plan as a set | The suggested name includes the position |
| 7 | Choose Mat only, then Desk break, then Strength keeper | Desk break shows Any position; Mat only comes back |
| 8 | Cardio, Standing only | No floor exercises in the warm-up or cool-down |
| 9 | Plan Chair only, remove the chair from the profile, open the kept plan | "Not enough exercises", with "Plan it in any position"; not "Planning…" |
| 10 | Calm morning, Mat only, 45 min | A shorter plan that says so, if exercises run out |
