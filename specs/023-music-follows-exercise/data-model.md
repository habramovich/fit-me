# Data model: Music follows the exercise

## Profile (`users/{uid}`, in `profile`)

| Field | Type | Rule |
|---|---|---|
| `musicFollows` | `'exercise'` or `'session'`, optional | missing or any other value reads as `exercise` |

Saved alone, like the other sound choices. Profile `schemaVersion` stays 1. The security rules only check
that `profile` is a map, so they don't change. An older app version ignores the field and keeps it.

## Mood (worked out, never stored)

| `musicFollows` | Mood |
|---|---|
| `exercise` | cardio → Upbeat; strength → Steady; yoga, taichi, mobility, stretching → Calm |
| `session` | as in 009: the plan's type, else most of the exercises, calmer on a tie |
