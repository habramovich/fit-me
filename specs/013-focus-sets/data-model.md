# Data model: Focus sets

## Focus

```ts
type Focus = 'full' | 'legs' | 'core' | 'back' | 'shoulders' | 'arms' | 'balance' | 'mobility'
```

Labels: Full body, Legs & glutes, Core, Back, Neck & shoulders, Chest & arms, Balance, Mobility &
stretching. Not stored on exercises.

| Focus | Body areas it covers (`BodyArea`) | Special rule |
|---|---|---|
| `legs` | quads, hamstrings, glutes, calves, ankles, hips | |
| `core` | core | |
| `back` | upperBack, lowerBack | |
| `shoulders` | shoulders, neck | |
| `arms` | chest, arms, wrists | |
| `balance` | (none) | fit 2 when the exercise has the `balance` tag; no partial |
| `mobility` | (none) | fit 2 when technique is `mobility` or `stretching`; fit 1 when technique is `yoga` and intensity is `gentle` |
| `full` | everything | no filter, no bonus |

`focusFit(e, focus)`: for area-based focuses, 2 if `e.worksAreas[0]` is in the set, else 1 if any
later area is, else 0. `focusFit(e, 'full')` is 2 for every exercise.

## Kept plan (`users/{uid}/plans/{id}`)

| Field | Type | Change |
|---|---|---|
| `id` | string | `{routine}-{minutes}` for Full body (unchanged); `{routine}-{minutes}-{focus}` otherwise |
| `focus` | `Focus` | new, optional on read: absent means `'full'`; written on every save |
| (all others) | | unchanged; `schemaVersion` stays 1 |

Rules: `request.resource.data.get('focus', 'full') in ['full','legs','core','back','shoulders','arms','balance','mobility']`.

## PlanInput

`focus?: Focus` (absent = `'full'`). Effective focus: `'full'` when `routine === 'cardio'`.
Planner constants: `FOCUS_MIN = 3`; bonuses +4.5 (fit 2) and +0.5 (fit 1) in the main part, +1.5
(fit ≥ 1) in warm-up and cool-down.

## PlanParams (route)

`{ routine, minutes, focus?: Focus }`; `focus` is omitted for Full body.

## Starter set

```ts
interface StarterSet {
  id: string                          // 'legs', 'core', 'back', 'shoulders', 'arms', 'balance',
                                      // 'mobility', 'kettlebell'
  name: string                        // 'Legs & glutes starter', …, 'Kettlebell basics'
  blurb: string                       // one line
  focus: Exclude<Focus, 'full'> | null // null for Kettlebell basics
  needs: Equipment[]                  // ['kettlebell'] for Kettlebell basics, else []
  items: SetItem[]                    // exerciseId, version, phase, dose (own amounts allowed)
}
```

Validity rules (tested): every `exerciseId` exists; `items[i].version` exists for it and its
equipment is within `needs` plus mat, chair, wall; each phase is one of the exercise's own phases
(`warmup`, `main`, `cooldown`) or allowed by the library's relaxed rule; the dose is inside its
range (`inRange`); 12 ≤ `setMinutes` ≤ 18; at least one item in each phase; every `main` item has
`focusFit ≥ 1` (for Kettlebell basics: needs a kettlebell); no duplicates; at most 40 items.

A copied starter becomes `SavedSet { name, source: 'starter:<id>', items }` (existing type).
