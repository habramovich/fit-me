# Quickstart: checking timed positions

## Automated

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

| Check | Covers |
|---|---|
| The rule: lunge to hamstring, glute bridge qualify; swing, hip circles, around the world, plank don't | FR-001 |
| Timed and back again leaves the item exactly as it was | scenario 9 |
| Position for every second of 30 + 45, on both sides, also after a pause | FR-003, SC-002 |
| Ticks and one change sound at the switch, none after a skip | FR-004 |
| Items without `timed` give their own dose object | FR-006 |

## In a browser

`npm run emulators`, then `npm run dev`. Use 360 × 640 and 820 × 1180.

| # | Do | Expect |
|---|---|---|
| 1 | Add Low lunge to hamstring stretch and a plank to a set, open both amounts | The choice only for the lunge |
| 2 | Choose Timed | Two pictures with 30 s each, no sideways scrolling, a new set length |
| 3 | Set 10 and 15, play | Ready view, 3-2-1, lunge, switch at 0:15, stretch, change of side, the same again |
| 4 | Watch the switch | Figure and text change; nothing else moves; ticks and a change sound |
| 5 | Pause at 0:17, wait, resume | The switch still comes at 0:15 |
| 6 | Reload the set | Still timed, same numbers |
| 7 | Choose Repetitions | "5 per side" is back |
| 8 | Glute bridge, Timed | Starts at 10 and 20 |
| 9 | Turn on reduced motion and play | The pose changes without the movement |
| 10 | Both drawing styles | Both positions are clear |
