# Quickstart: validating strength batch 8

Run from PowerShell (`npm.cmd` if scripts are blocked). Vitest must be started from a `C:\…` path.

## 1. Automated checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Expected: all green. `exercises.test.ts` validates all 87 exercises; `plan.test.ts` covers the
level rule and the kettlebell exclusion; `geometry.test.ts` covers the bell anchor.

## 2. Look at every figure (FR-011, SC-005)

```powershell
$env:FIGURES = 'push-up,plank,side-plank,wrist-warm-up,chair-dip,kettlebell-deadlift,goblet-squat,kettlebell-row,kettlebell-halo,kettlebell-press,kettlebell-curl,kettlebell-swing'
npm.cmd run render:figures
$env:STYLE = 'doodle'; npm.cmd run render:figures
```

Open each PNG in `figure-renders/`. One row per version, one column per key pose. Check limb
lengths, arrows and labels, that the bell is in the hand or hands in every pose, and that the
doodle face looks the right way (set `nose` if not).

## 3. In the app (emulators)

```powershell
npm.cmd run emulators
npm.cmd run dev    # another terminal
```

At phone and tablet widths:

1. Library: search "plank", "push", "dip", "wrist", "kettlebell". Open each of the twelve and press
   Try it. (US1, SC-001)
2. Profile → equipment: Kettlebell is offered and off. Make several Strength keeper plans:
   no kettlebell move appears. (US2 #2)
3. Tick Kettlebell and make several Strength keeper plans and Reshuffle: kettlebell moves appear.
   Calm morning shows none. (US2 #3, edge case)
4. Untick Chair, keep Kettlebell: Kettlebell row never appears. (edge case)
5. Profile level Beginner: a plan with Push-up shows the on-the-knees version; set the level to
   Intermediate: it shows the standard one. (US3)
6. Set Wrists to Avoid: none of Push-up, Plank, Side plank, Chair dip, Wrist warm-up appears.
   Set Shoulders to Go easy: they use their easier version. (US1 #4–5)
7. Add a kettlebell exercise to a set, untick Kettlebell, play the set: it still plays. (US2 #2)

## 4. Owner review

```powershell
npx firebase hosting:channel:deploy batch-8 --expires 7d --project fit-me-today
```

Open the preview URL + `#/review`. This publishes a public preview URL, so ask the owner first.
