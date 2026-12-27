# Quickstart: checking a varied Weekend longer

## Before changing the planner

Save the plans the current code makes for Calm morning, Desk break, Strength keeper and Cardio: every focus,
10 and 30 minutes, several profiles, 10 fixed days. Keep the file outside the repository. Afterwards they
must be identical (SC-004).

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
| 200 days at 10, 20 and 35 minutes for the profiles in the spec: cardio and strength in every main part | SC-001 |
| The same days at 20 and 35 minutes: at least five types, none above 40% | SC-002 |
| Default profile, 35 minutes: tai chi is 10–25% of main exercises | SC-003 |
| Each type set to Lots: its share is higher than with every type at Some | FR-003 |
| Cardio at None, Chair only, a Mobility focus, a strength class today: still a plan, without the missing type | FR-004 |
| Swapping the only cardio or strength exercise: the same type comes first | FR-005 |

## In a browser

`npm run emulators`, then `npm run dev`. Use 360 × 640 and 820 × 1180.

| # | Do | Expect |
|---|---|---|
| 1 | Open Today and look at Weekend longer | "Longer, with a bit of everything", on one or two lines |
| 2 | Plan 35 minutes and reshuffle a few times | A mix of types each time, one cardio block after 1–3 exercises |
| 3 | Plan 10 minutes | Cardio and strength in Main |
| 4 | In the profile set yoga to Lots and cardio to None, then plan 35 minutes | A little more yoga, no cardio, everything else still there |
| 5 | Plan 20 minutes and swap the only strength exercise | Another strength exercise, if one fits the same place |
| 6 | Open the Schedule form for a home session | The same description |
