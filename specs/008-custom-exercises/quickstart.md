# Quickstart: Add Your Own Exercises

## Automated

From PowerShell (see AGENTS.md):

```powershell
npm.cmd test              # custom.ts validation and mapping, image sizing, registry and replacement, similarity, planner, form
npm.cmd run test:rules    # rows 51–61 in contracts/firestore-access.md (needs Java 21)
npm.cmd run lint; npm.cmd run format:check; npm.cmd run build
```

## By hand (emulators, phone and tablet widths)

`npm run emulators`, then `npm run dev`. The seed invites two people (`invited@example.com`,
`friend@example.com`); sign in as each in two browser profiles.

1. **Add (US1)**: as person 1, Library → Add exercise. Try saving empty: errors show by the fields.
   Fill in "Towel calf stretch" (mobility, calves, standing, time 30 s, range 20–45, per side, two
   steps), pick a photo; the note about everyone seeing it shows. Save → it opens, with the photo.
2. **Shared (US1)**: as person 2, Library → Added filter shows it with "Added by <name>"; search
   "calves" finds it; add it to a set; play the set; the timer runs 30 s per side.
3. **Edit/delete (US2)**: person 2 sees no Edit or Delete. Person 1 edits the name and removes the
   photo; person 2 sees the change. Person 1 deletes it (confirms); person 2's set shows "No longer
   available", the set still plays the rest, Progress still loads and names it "Deleted exercise".
4. **Planner (US3)**: add a gentle hip mobility exercise for warm-up; plan Calm mornings until it
   appears with a reason; mark it Not for me; it no longer appears.
5. **Offline**: turn the network off, add an exercise, turn it on; it appears for person 2.
6. **Look it up (US4)**: new exercise, type "calf": built-in calf exercises are suggested; Start from
   this fills the form (not name or photo); Search videos opens a new tab and the form keeps its
   values.
7. **Drawn figure (US5)**: tick Ask for a drawn figure, save; the page says one has been asked for.
   `npm run figure-requests -- --emulator` writes it to `figure-requests/`. Add a built-in with
   `replaces: ['<its id>']` and `suggestedBy`; the Library shows only the built-in with "Suggested
   by", the set that used it plays the built-in, and the Favourite mark still shows.
8. **Photo privacy**: save a phone photo with location; download the stored image from the
   emulator UI and check it has no EXIF data (e.g. `exiftool` shows none).
