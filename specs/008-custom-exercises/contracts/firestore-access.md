# Access matrix additions: `customExercises` (rows 51–61)

Extends [specs/001-foundation-signin/contracts/firestore-access.md](../../001-foundation-signin/contracts/firestore-access.md).
Each row is one automated test in `tests/rules/firestore.rules.test.ts`. `A` and `B` are invited,
`U` is not on the allowlist, `X` is invited but unverified. `E` is a valid exercise document
created by A (`createdBy: 'alice'`).

| # | Actor | Operation | Expected |
|---|---|---|---|
| 51 | A, B | get `customExercises/E`, list `customExercises` | allow |
| 52 | U, X, anon | get or list `customExercises` | deny |
| 53 | A | create a valid exercise with `createdBy` = A | allow |
| 54 | A | create with `createdBy` = B | deny |
| 55 | A | create with an unknown field, an unknown technique, an empty name, no works-areas, no phases, 0 or 11 steps, or a 6th cue | deny |
| 56 | A | create with an `image` over 200 000 characters, or not a JPEG data URL | deny |
| 57 | A | update fields of E; delete E | allow |
| 58 | A | update E changing `createdBy` | deny |
| 59 | B | update or delete E | deny |
| 60 | U | create an exercise | deny |
| 61 | A | create with `figureWanted` true; create with `figureWanted` not a boolean | allow; deny |
