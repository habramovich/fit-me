# Data model: Strength batch 8

No stored shape changes. Two type changes and twelve new content entries.

## Equipment

`Equipment = 'none' | 'mat' | 'chair' | 'wall' | 'band' | 'kettlebell'`

- `HomeEquipment` (everything except `'none'`) gains `'kettlebell'`.
- `Profile.equipment` may contain it. Existing profiles have no such entry; nothing is migrated.
- Labels: profile "Kettlebell"; exercise page "Kettlebell".

## Props.bell

```ts
interface Props {
  // ...existing chair, wall, seat
  /** A kettlebell held in the hand(s), drawn at the wrist(s) in every pose. */
  bell?: { hand: 'N' | 'F' | 'both'; hang: 'down' | 'arm' }
}
```

`bellAt(pose, bell)` returns `{ handle: Point; body: Point }` for drawing. It is pure and tested.

## Level

`Exercise.level` (`beginner | intermediate | advanced`) is unchanged but is now read by
`chooseVersion`: `LEVEL_RANK[e.level] > LEVEL_RANK[profile.level]` selects the order
`['easier', 'standard']`.

## The twelve exercises

`P` = primary area first. Technique and level as in the spec.

| id | name | worksAreas | loadsAreas | equipment | position | intensity | phases | tags |
|---|---|---|---|---|---|---|---|---|
| `push-up` | Push-up | chest, arms, shoulders, core | wrists, shoulders | mat | lying | moderate | main | boneLoading |
| `plank` | Plank | core, shoulders, glutes | wrists, shoulders | mat | lying | moderate | main | |
| `side-plank` | Side plank | core, hips, shoulders | shoulders, wrists | mat | lying | moderate | main | balance |
| `wrist-warm-up` | Wrist warm-up | wrists, arms | wrists | mat | kneeling | gentle | warmup | |
| `chair-dip` | Chair dip | arms, chest, shoulders | shoulders, wrists | chair | seated | moderate | main | |
| `kettlebell-deadlift` | Kettlebell deadlift | glutes, hamstrings, lowerBack, core | lowerBack | kettlebell | standing | moderate | main | boneLoading |
| `goblet-squat` | Goblet squat | quads, glutes, core | knees | kettlebell | standing | moderate | main | boneLoading |
| `kettlebell-row` | Kettlebell row | upperBack, arms, shoulders | lowerBack, shoulders | kettlebell, chair | standing | moderate | main | |
| `kettlebell-halo` | Kettlebell halo | shoulders, upperBack, arms | shoulders | kettlebell | standing | moderate | warmup, main | |
| `kettlebell-press` | Kettlebell press | shoulders, arms, upperBack, core | shoulders | kettlebell | standing | moderate | main | |
| `kettlebell-curl` | Kettlebell curl | arms | none | kettlebell | standing | moderate | main | |
| `kettlebell-swing` | Kettlebell swing | glutes, hamstrings, core, heart | lowerBack, shoulders | kettlebell | standing | moderate | main | |

Version-level exceptions (equipment or position that differ from the exercise):

| Exercise · version | Override |
|---|---|
| Wrist warm-up · easier (standing, hands on a wall or counter edge) | position `standing`, equipment `wall` |
| Chair dip · all | position `seated`, equipment `chair` |
| Goblet squat · easier (to a chair) | equipment `kettlebell`, `chair` |
| Kettlebell press · easier (seated) | position `seated`, equipment `kettlebell`, `chair` |

Chair dip is `seated` because the person starts on the chair. That also makes it eligible for Desk
break (positions standing and seated, equipment chair), which is intended: it is a short
upper-body move that needs only a chair.

Doses are set when each file is written, inside the library's rules (reps 1–50, sets 1–5,
seconds 5–300; target inside the range; 2–6 steps; 2–3 cues).
