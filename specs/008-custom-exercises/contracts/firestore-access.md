# Access matrix additions: `customExercises` (rows 41–50)

Extends [specs/001-foundation-signin/contracts/firestore-access.md](../../001-foundation-signin/contracts/firestore-access.md).
Each row is one automated test in `tests/rules/firestore.rules.test.ts`. `A` and `B` are invited,
`U` is not on the allowlist, `X` is invited but unverified. `E` is a valid exercise document
created by A (`createdBy: 'alice'`).

| # | Actor | Operation | Expected |
|---|---|---|---|
| 41 | A, B | get `customExercises/E`, list `customExercises` | allow |
| 42 | U, X, anon | get or list `customExercises` | deny |
| 43 | A | create a valid exercise with `createdBy` = A | allow |
| 44 | A | create with `createdBy` = B | deny |
| 45 | A | create with an unknown field, an unknown technique, an empty name, no works-areas, no phases, 0 or 11 steps, or a 6th cue | deny |
| 46 | A | create with an `image` over 200 000 characters, or not a JPEG data URL | deny |
| 47 | A | update fields of E; delete E | allow |
| 48 | A | update E changing `createdBy` | deny |
| 49 | B | update or delete E | deny |
| 50 | U | create an exercise | deny |
