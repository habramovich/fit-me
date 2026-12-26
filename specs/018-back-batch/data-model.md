# Data Model: Back batch 12

Static content only. Nothing new is stored: no collection, no profile field, no rules change.

## Types (`src/exercises/types.ts`)

| Type | Change |
|---|---|
| `Limbs.fi` | **new**, `Point`, optional: fingertips. In every key pose of a figure or none, per side |
| `FigureSpec.holdShare` | **new**, `number`, optional, 0–0.8, default 0.25: share of each step spent still. Slow pace only |
| `Props.strap.at` | **new**, `('front' \| 'back')[]`, optional, one per key pose; only without `foot` |

## Exercises

All are beginner level, batch 12, no tags, in this order. Areas list the primary one first. "Needs" is for
every version unless noted.

| id | Name | Technique | Position · view | Needs | Works | Loads | Intensity | Phases |
|---|---|---|---|---|---|---|---|---|
| `kneeling-hip-reach` | Kneeling hip stretch with a reach | mobility | kneeling · side (E: standing) | mat (E: none) | hips, quads, lowerBack | knees | gentle | warmup, main, cooldown |
| `thread-the-needle` | Thread the needle | stretching | kneeling · side | mat | upperBack, shoulders, neck | neck, shoulders | gentle | main, cooldown |
| `open-book` | Open book | mobility | lying · front | mat | upperBack, chest, shoulders | shoulders | gentle | warmup, main, cooldown |
| `mcgill-curl-up` | McGill curl-up | strength | lying · side | mat | core, lowerBack | neck | moderate | main |
| `prone-y-t-raises` | Prone Y and T raises | strength | lying · side | mat | upperBack, shoulders | lowerBack, shoulders | moderate | main |
| `chair-upper-back-stretch` | Upper-back stretch over a chair | mobility | seated · side | chair | upperBack, chest, shoulders | upperBack | gentle | warmup, main |
| `neck-presses` | Neck presses | strength | standing · front | none | neck, shoulders | neck | gentle | main |
| `forearm-stretch` | Forearm stretch | stretching | standing · side | none | wrists, arms | wrists | gentle | warmup, main, cooldown |
| `leg-swings` | Leg swings | mobility | standing · side | wall | hips, hamstrings, glutes | hips | gentle | warmup, main |
| `shoulder-pass-through` | Shoulder pass-through | mobility | standing · front | strap | shoulders, chest, upperBack | shoulders | gentle | warmup, main |

Doses: target `[min, max]`; `/side` = `perSide: true`. The time after a repetition count is `secondsPerRep`.

| id | Easier | Standard | Harder | `holdShare` |
|---|---|---|---|---|
| `kneeling-hip-reach` | standing, long stance; 5 `[4, 8]` /side, 6 s each | ease forward as the back-leg arm reaches up; 6 `[4, 8]` /side, 6 s each | pause at the top for a breath; 6 `[5, 8]` /side, 10 s each | H: 0.5 |
| `thread-the-needle` | arm slides a little way; 20 s `[15, 30]` /side | shoulder and head rest on the mat; 30 s `[20, 45]` /side | other arm reaches forward; 45 s `[30, 60]` /side | |
| `open-book` | arm opens halfway; 5 `[4, 6]` /side, 6 s each | arm opens to the other side, eyes follow; 5 `[4, 8]` /side, 9 s each | breathe with the arm open; 5 `[4, 8]` /side, 12 s each | H: 0.5 |
| `mcgill-curl-up` | head only; 4 `[3, 6]` /side, 6 s each | head and shoulders; 4 `[3, 6]` /side, 10 s each | longer holds; 5 `[4, 8]` /side, 14 s each | all: 0.6 |
| `prone-y-t-raises` | arms only, forehead resting; 4 `[3, 6]`, 1 set, 8 s each | arms and chest lift a little; 5 `[4, 8]`, 2 sets, 8 s each | each lift held; 6 `[4, 8]`, 2 sets, 12 s each | H: 0.5 |
| `chair-upper-back-stretch` | small movement; 6 `[4, 8]`, 5 s each | hands behind the head; 8 `[6, 10]`, 5 s each | arms reach overhead; 8 `[6, 10]`, 6 s each | |
| `neck-presses` | lighter, shorter; 2 rounds `[1, 3]`, 16 s each | 3 rounds `[2, 4]`, 24 s each | longer presses; 3 rounds `[2, 5]`, 36 s each | all: 0.7 |
| `forearm-stretch` | elbow bent; 2 `[1, 3]` /side, 20 s each | arm long; 2 `[1, 3]` /side, 30 s each | longer in each; 2 `[2, 3]` /side, 40 s each | all: 0.8 |
| `leg-swings` | small; 8 `[6, 10]` /side, 4 s each | 10 `[8, 15]` /side, 4 s each | bigger, fingertips on the wall; 12 `[10, 15]` /side, 4 s each | |
| `shoulder-pass-through` | up to overhead and back; 8 `[6, 10]`, 5 s each | over and behind, wide grip; 6 `[5, 10]`, 8 s each | hands a little closer; 6 `[5, 10]`, 8 s each | |

- One set unless noted.
- McGill curl-up's two sides are the bent knee: swap legs halfway. A repetition is one lift and hold.
- A repetition of Prone Y and T raises is one Y and one T. A round of Neck presses is four presses: front,
  back, right, left; its dose carries `repsNote: 'rounds'`.
- Leg swings sets `pace: 'flowing'`, so the leg doesn't stop at each end.
- `forearm-stretch` has no `breath` (research R2); its breathing line covers it. `neck-presses` is front view
  and needs none either.
- `shoulder-pass-through`: standard and harder use `strap: { hands: 'both', at: ['front', 'front', 'back',
  'front'] }`; easier has two key poses and no `at`.

Take care notes: the table in spec FR-003, word for word unless the owner changes one at review.

## Counts

Library 119 → 129. Mobility gains five, strength three, stretching two. Suited to the Back focus: seven
(upper back first in `thread-the-needle`, `open-book`, `prone-y-t-raises` and `chair-upper-back-stretch`;
back as a later area in `kneeling-hip-reach`, `mcgill-curl-up` and `shoulder-pass-through`).
