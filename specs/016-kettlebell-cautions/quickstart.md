# Quickstart: validating batch 9

## Automated

From PowerShell (see AGENTS.md: Vitest from Git Bash fails on Windows):

```powershell
npm.cmd test        # library rules (caution on every exercise, no safety words in cues),
                    # planner (strap/block, level, kettlebell), machine (isFirstTime, asksRating),
                    # geometry (bellAtPhase), search by equipment, player and page components
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Expected: all pass; the library test counts 97 exercises.

## Figures

```powershell
$env:FIGURES='suitcase-carry,kickstand-deadlift,single-leg-deadlift,half-kneeling-press,floor-press,goblet-reverse-lunge,kettlebell-pullover,around-the-world,kettlebell-windmill,half-get-up,kettlebell-row,kettlebell-swing,goblet-squat,kettlebell-deadlift,kettlebell-halo,kettlebell-press,kettlebell-curl'
npm.cmd run render:figures
$env:STYLE='doodle'; npm.cmd run render:figures
```

Look at every row of `figure-renders/<id>.png` and `<id>-doodle.png`: the bell is at the holding
hand in every pose, limb lengths hold, nothing goes below the mat; Around the world shows the bell
change hands and pass behind the back.

## In the app (emulators)

`npm run emulators`, `npm run seed`, `npm run dev`; check at phone and tablet widths.

1. **Library**: 97 exercises. Search "kettlebell": every kettlebell exercise, including Goblet squat
   and Suitcase carry. Open any exercise: a Take care note under How to; switch versions: the
   harder Kettlebell row shows its own note and Kettlebell as its only equipment.
2. **Chair dip, Shoulder rotations, Wall angels, Wrist warm-up**: the safety words are in Take care,
   not in the cues.
3. **Player, first time**: play an exercise never done before (Try it on a new one): How to is open
   with Take care first; the controls stay in place. Finish it, play it again: How to starts closed
   and the note is inside it.
4. **Player, rating after every exercise** (Profile choice): ratings still come after every
   exercise, and How to still opens only for exercises done for the first time.
5. **Profile**: Yoga strap and Yoga blocks are offered, off by default; ticking them saves.
6. **Plans**: with Kettlebell unticked, make many plans: no kettlebell exercise. Tick it, set level
   Beginner, make Strength keeper plans: Single-leg deadlift, Windmill and Half get-up appear only in
   their easier version. Set Advanced: the seven older kettlebell moves use their harder version.

## Owner review

```powershell
npm.cmd run build
npx firebase hosting:channel:deploy batch-9 --expires 7d --project fit-me-today
```

Open the preview URL + `#/review`, Batch 9 (new figures and notes), then batches 1–8 for the notes
on the existing exercises.
