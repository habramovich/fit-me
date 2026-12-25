# Data Model: Yoga batches 10 and 11

Static content only. Nothing new is stored: no collection, no profile field, no rules change.

## Types (`src/exercises/types.ts`)

| Type | Change |
|---|---|
| `Block` | **new**: `{ x: number; y?: number; size: 'low' \| 'medium' \| 'tall' }`; `x` middle, `y` bottom edge, default 152 |
| `Props.blocks` | **new**, `Block[]`, optional |
| `Props.strap` | **new**, `{ hands: 'N' \| 'F' \| 'both'; foot?: 'N' \| 'F' }`, optional |
| `Version.withGear` | **new**, `{ gear: 'strap' \| 'block'; text: string }`, optional; text 20–180 characters, 1–2 sentences |

## Exercises

All are technique `yoga`. Areas list the primary one first. "Needs" is for every version unless noted.
Doses: target `[min, max]`; `/side` = `perSide: true`. E, S, H = easier, standard, harder.

### Batch 10

| id | Name | Level | Position · view | Needs | Works | Loads | Intensity | Phases | Tags |
|---|---|---|---|---|---|---|---|---|---|
| `chair-pose` | Chair pose | beginner | standing · side | none | quads, glutes, core, shoulders | knees | moderate | main | boneLoading |
| `crescent-lunge` | Crescent lunge | beginner | standing · side | none | quads, hips, glutes, core | knees | moderate | main | boneLoading |
| `warrior-three` | Warrior three | intermediate | standing · side | none | glutes, hamstrings, core, ankles | ankles, lowerBack | moderate | main | balance, boneLoading |
| `triangle-pose` | Triangle pose | beginner | standing · front | none | hamstrings, hips, core, chest | lowerBack | gentle | main, cooldown | |
| `goddess-pose` | Goddess pose | beginner | standing · front | none | quads, hips, glutes | knees | moderate | main | boneLoading |
| `half-moon` | Half moon | intermediate | standing · front | block, wall | hips, glutes, hamstrings, ankles, core | ankles | moderate | main | balance |
| `dancer-pose` | Dancer pose | intermediate | standing · side | wall | quads, hips, chest, ankles | knees, lowerBack | moderate | main | balance |
| `cobra` | Cobra | beginner | lying · side | mat | upperBack, lowerBack, chest | lowerBack, wrists | gentle | warmup, main | |
| `camel-pose` | Camel pose | intermediate | kneeling · side | mat, block (E, H: mat) | chest, hips, quads, upperBack | lowerBack, neck, knees | moderate | main | |
| `dolphin-pose` | Dolphin pose | beginner | kneeling · side | mat | shoulders, upperBack, hamstrings, core | shoulders | moderate | main | |
| `boat-pose` | Boat pose | intermediate | seated · side | mat | core, hips | lowerBack | moderate | main | |
| `half-sun-salutation` | Half sun salutation | beginner | standing · side | none | hamstrings, upperBack, shoulders, lowerBack | lowerBack | gentle | warmup, main | breathing |

| id | Easier | Standard | Harder |
|---|---|---|---|
| `chair-pose` | shallow sit, hands on thighs; 15 s `[10, 20]` | arms forward; 20 s `[15, 30]` | arms overhead, deeper; 30 s `[20, 45]` |
| `crescent-lunge` | short stance, hands on hips; 15 s `[10, 20]` /side | long stance, back heel up, hands on the front thigh; 20 s `[15, 30]` /side | arms overhead; 30 s `[20, 45]` /side |
| `warrior-three` | back toes on the floor, hands on hips; 15 s `[10, 20]` /side | back leg level, hands on hips; 15 s `[10, 25]` /side | arms reaching forward; 20 s `[15, 30]` /side |
| `triangle-pose` | short stance, hand above the knee; 20 s `[15, 30]` /side | hand on the shin, top arm up; 30 s `[20, 45]` /side | hand at the ankle; 40 s `[30, 60]` /side |
| `goddess-pose` | shallow bend, hands on thighs; 15 s `[10, 20]` | hands at the chest; 20 s `[15, 30]` | deeper, arms up and bent; 30 s `[20, 45]` |
| `half-moon` | back against the wall, hand on a tall block, top hand on the hip; 10 s `[5, 15]` /side | wall within reach, hand on a tall block, top hand on the hip; 15 s `[10, 25]` /side | lower block, top arm up; 20 s `[15, 30]` /side |
| `dancer-pose` | foot held low, almost upright, hand on the wall; 15 s `[10, 20]` /side | foot lifts back, small lean, hand on the wall; 15 s `[10, 25]` /side | leaning further, fingertips on the wall; 20 s `[15, 30]` /side |
| `cobra` | small lift; 6 `[4, 8]`, 1 set, 5 s each | chest up, elbows bent; 8 `[6, 10]`, 1 set, 5 s each | hands hover at the top; 8 `[6, 10]`, 2 sets, 6 s each |
| `camel-pose` | hands on the lower back, small lean; 10 s `[5, 15]` | hands on tall blocks beside the heels; 15 s `[10, 25]` | hands on the heels; 20 s `[15, 30]` |
| `dolphin-pose` | knees well bent; 15 s `[10, 20]` | knees softly bent; 20 s `[15, 30]` | legs long; 30 s `[20, 45]` |
| `boat-pose` | hands behind the thighs, toes down; 10 s `[5, 15]` | shins level, arms forward; 15 s `[10, 25]` | legs straight; 20 s `[15, 30]` |
| `half-sun-salutation` | hands to thighs, knees bent; 4 `[3, 6]`, 1 set, 12 s each | reach up → fold → half lift → fold and rise; 5 `[3, 8]`, 1 set, 12 s each | half lift held for a breath; 6 `[4, 8]`, 1 set, 16 s each |

Half sun salutation's four key poses: arms overhead, fold, half lift, fold. The last transition (rise with the
arms) breathes in; so: out, in, out, in.

### Batch 11

All gentle. Phases `cooldown` unless noted.

| id | Name | Level | Position · view | Needs | Works | Loads | Phases | Tags |
|---|---|---|---|---|---|---|---|---|
| `lying-hamstring-stretch` | Lying hamstring stretch | beginner | lying · side | mat, strap | hamstrings, calves, hips | | main, cooldown | |
| `pigeon-pose` | Pigeon pose | intermediate | kneeling · side | mat, block | hips, glutes, quads | knees | main, cooldown | |
| `garland-squat` | Garland squat | beginner | standing · front | block | hips, ankles, lowerBack | knees, ankles | main, cooldown | |
| `cow-face-arms` | Cow-face arms | beginner | standing · side | strap | shoulders, chest, arms | shoulders | warmup, main, cooldown | |
| `supported-fish` | Supported fish | beginner | lying · side | mat, block | chest, shoulders, upperBack | neck | cooldown | |
| `supported-bridge` | Supported bridge | beginner | lying · side | mat, block | hips, lowerBack, glutes | lowerBack | cooldown | |
| `reclined-bound-angle` | Reclined bound angle | beginner | lying · side | mat, block | hips, chest | | cooldown | |
| `legs-up-the-wall` | Legs up the wall | beginner | lying · side | mat, wall (E: mat, chair) | hamstrings, calves, lowerBack | | cooldown | |
| `happy-baby` | Happy baby | beginner | lying · side | mat | hips, lowerBack, hamstrings | | cooldown | |
| `body-scan` | Body-scan relaxation | beginner | lying · side | mat | lowerBack, neck, shoulders, hips | | cooldown | breathing |

| id | Easier | Standard | Harder |
|---|---|---|---|
| `lying-hamstring-stretch` | other knee bent, foot down; 30 s `[20, 45]` /side | other leg long; 40 s `[30, 60]` /side | leg closer; 60 s `[45, 90]` /side |
| `pigeon-pose` | hips on two stacked blocks; 30 s `[20, 45]` /side | hip on one block, hands down in front; 45 s `[30, 60]` /side | folded forward over the shin; 60 s `[45, 90]` /side |
| `garland-squat` | seat on two stacked blocks; 30 s `[20, 45]` | seat on one tall block, elbows inside the knees; 40 s `[30, 60]` | seat on one low block; 45 s `[30, 60]` |
| `cow-face-arms` | hands far apart on the strap; 20 s `[15, 30]` /side | hands walk closer; 30 s `[20, 45]` /side | hands almost meet; 40 s `[30, 60]` /side |
| `supported-fish` | one low block under the upper back, head on a cushion; 45 s `[30, 90]` | medium block under the upper back, medium block under the head; 60 s `[45, 180]` | — |
| `supported-bridge` | low block; 45 s `[30, 90]` | medium block; 60 s `[45, 180]` | medium block, one leg long; 45 s `[30, 90]` /side |
| `reclined-bound-angle` | feet further away, medium blocks under the knees; 60 s `[45, 180]` | low blocks under the knees; 90 s `[60, 180]` | — |
| `legs-up-the-wall` | calves on a chair seat; 90 s `[60, 300]` | legs up; 90 s `[60, 300]` | legs wide; 90 s `[60, 180]` |
| `happy-baby` | hands behind the thighs; 45 s `[30, 90]` | hands on the feet; 45 s `[30, 120]` | legs straighter; 60 s `[45, 120]` |
| `body-scan` | knees bent, feet down; 120 s `[60, 300]` | legs long, arms by the sides; 120 s `[60, 300]` | — |

In Supported fish's easier version the cushion is only in the steps, not drawn.

Take care notes: the "Take care" column of spec FR-002 and FR-003, written to 016's contract.

## Gear lines (`withGear`)

Written for the versions listed; other versions have none.

| Exercise | Versions | Gear | Text |
|---|---|---|---|
| `forward-fold` | standard | block | Rest your hands on the blocks instead of letting them hang. The floor comes closer, so your back stays long and the pull on your legs is softer. |
| `low-lunge` | standard | block | Put a block on each side of your front foot and press your hands into them. Your chest lifts, and less weight sits on your front leg. |
| `childs-pose` | standard | block | Rest your forehead on a block, laid flat. Your neck can relax, and your hips settle closer to your heels. |
| `butterfly` | easier, standard | block | Slide a block under each knee. Your inner thighs can let go, so the stretch is softer and easier to hold. |
| `hamstring-stretch` | easier, standard | strap | Loop the strap round the ball of the front foot and hold both ends. Your toes draw toward you, so your calf stretches too and you lean less. |
| `triangle-pose` | easier, standard | block | Rest your lower hand on a block in front of your shin. You don't reach as far, so your chest opens and your side stays long. |
| `crescent-lunge` | easier, standard | block | Rest your hands on two tall blocks beside your front foot. Balance is easier, so you can feel the stretch in the back hip for longer. |

## Counts

Library 97 → 109 (batch 10) → 119 (batch 11). Intermediate: `warrior-three`, `half-moon`, `dancer-pose`,
`camel-pose`, `boat-pose`, `pigeon-pose`.
