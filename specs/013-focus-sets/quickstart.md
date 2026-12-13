# Quickstart: validating focus sets

Run from PowerShell (`npm.cmd` if scripts are blocked). Vitest must be started from a `C:\…` path.

## 1. Automated checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
# rules (needs Java 21 on PATH)
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot'; $env:Path = "$env:JAVA_HOME\bin;$env:Path"
npm.cmd run test:rules
```

Expected: all green. In particular `focus.test.ts` (fit rules on known exercises), the planner's
focus sweep (every focus × non-Cardio session type × default and kettlebell profile × many dates),
`starters.test.ts` (validity rules in [data-model.md](data-model.md)), and the three new rules rows.

## 2. In the app (emulators, phone 390 px and tablet 820 px)

```powershell
npm.cmd run emulators      # needs Java on PATH as above
npm.cmd run dev            # another terminal
```

1. Today: choose Strength keeper, Legs & glutes, 20 min, and press Plan. Every main exercise is a
   leg or glute move and says "Today's focus: legs & glutes". Go back, choose Full body: the plan
   is the one you had before. (US1 #1–7, SC-002)
2. Choose Cardio: the Focus choice disappears; the plan is a Cardio plan. (US1 #2)
3. Plan Core, then Back, same session type and length: two separate planned sessions; reload and
   both are unchanged. Swap one main item: the replacement fits the focus. (US1 #8, #11, FR-009)
4. Save a focus plan as a set: the suggested name includes the focus. (US1 #9)
5. Profile: set Wrists to Avoid and Equipment to none; plan Chest & arms: a note says few exercises
   fit and the plan is still complete. (US1 #6)
6. Today → Starter sets: eight cards, each 12–18 min. Kettlebell basics says "Needs: kettlebell"
   until Kettlebell is ticked. With wrists to Avoid, Chest & arms says it includes exercises that
   load wrists. Add two, see them under Your sets, edit one, play the other. (US2)
7. Library: pick Back: back exercises only, fully fitting first; add Strength: both apply; open the
   Library from a set's "add exercise": the Focus chips are there. (US3)
8. Open a plan that was kept before this build (an old `calm-15`-style id): it opens as Full body.
   (US1 #10, SC-005)

## 3. Owner review

Review the eight starter sets (exercises, order and amounts) and try each focus once. The
quickstart's step 6 produces the screenshots to look at. Do not deploy a preview channel without
asking: it publishes a public URL.
