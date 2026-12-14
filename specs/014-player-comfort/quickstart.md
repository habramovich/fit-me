# Quickstart: Session player comfort

## Automated

From PowerShell (not Git Bash, see AGENTS.md):

```powershell
npm.cmd test          # machine, cues, profile defaults, PlayerScreen, Profile
npm.cmd run lint
npm.cmd run build
```

Expected: the machine tests cover every transition in [data-model.md](data-model.md); no rules
change, so `test:rules` is not needed.

## In the browser

`npm run emulators`, `npm run seed`, `npm run dev`. Sign in with the seeded user, then check at
360 × 640, 390 × 844 and a tablet (portrait and landscape), poses on and off.

1. **Ready screen** (US2): open a saved set mixing a lying exercise, a standing one and a
   kettlebell move. Each exercise opens on "Ready to start?" with the figure moving, the amount
   and "Needs: …". Wait 60 s: no clock runs. Start a timed one: 3-2-1, then the full clock. Start
   a rep one: Done straight away. Back returns to the previous ready screen. Skip and Not for me
   work; Not for me shows the toast and the Library shows the mark.
2. **One Done** (US1): Glute bridge (3 sets) and a per-side rep exercise each end with one tap.
   A timed per-side exercise still switches sides with the 5 s countdown.
3. **Ratings** (US3): the seed has no sessions, so first play a short set to the end (every
   exercise asks: all are new). Play it again: no questions. Add a never-done exercise to it: only
   that one asks. Set Profile → In a session → "Every
   exercise": every finish asks. Progress shows the ratings given.
4. **Fit** (US4): with How to closed nothing scrolls at 360 × 640. Open How to: range and cues
   appear, the main button stays put; next exercise: closed again.
5. **Session time**: play a short set, idle on ready screens for a few minutes; the summary's
   minutes match the active time only.
6. **Sound**: with cues on, 3-2-1 ticks after Start, start cue at the clock, chime when a hold
   ends by itself; nothing when a ready screen appears.
