# Data model: Plan a session by position

## Place and PositionChoice (not stored on exercises)

| Value | Label | In a sentence | A version is here when |
|---|---|---|---|
| `any` | Any position | – | always |
| `standing` | Standing only | standing only | its position is standing |
| `chair` | Chair only | chair only | its position is seated and it doesn't need a mat |
| `mat` | Mat only | mat only | its position is kneeling or lying, or it is seated and needs a mat |

A version's position and equipment are its own when set, else the exercise's.

## RoutineDef (static, `src/planner/routines.ts`)

| Field | Type | Values |
|---|---|---|
| `places` | `Place[]` | calm, strength, weekend: standing, chair, mat · desk: standing, chair · cardio: standing |

**Offered positions** = `any`, then `places` in that order, without `chair` when the profile has no chair
and without `mat` when it has no mat.

**Position in effect when planning** = the one asked for if the session type lists it, else `any`. The
profile's equipment is not part of this: a Chair only plan without a chair is "not enough exercises",
not a plan in other positions.

## Choosing a version

1. The usual version, exactly as today. None: the exercise is out.
2. Position `any`: use it.
3. Otherwise, in today's order of preference, the first version that passes today's checks, is in the
   place, and ranks no higher than the usual one (easier < standard < harder). None: the exercise is
   out.

## Kept plan (`users/{uid}/plans/{id}`)

| Field | Type | Rule |
|---|---|---|
| `position` | string, optional | one of `any`, `standing`, `chair`, `mat`; absent or unknown reads as `any` |

**Id**: `{routine}-{minutes}[-{focus}][-{position}]`, leaving out `full` and `any`. Focus and position
names don't overlap, so ids can't collide.

| Plan | Id |
|---|---|
| Strength keeper, 20 min | `strength-20` (unchanged) |
| … Core | `strength-20-core` (unchanged) |
| … Standing only | `strength-20-standing` |
| … Core, Standing only | `strength-20-core-standing` |

`schemaVersion` stays 1. No migration. Sessions, saved sets and the schedule don't change.
