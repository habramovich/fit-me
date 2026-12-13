# Research: Strength batch 8

## R1. How to say "needs a kettlebell"

- **Decision**: a new `Equipment` value, `'kettlebell'`, ticked in the Profile like Mat, Chair, Wall
  and Band. Every version of every kettlebell exercise lists it.
- **Rationale**: the planner already skips any version whose equipment the person lacks, so no
  planner change is needed for FR-005. Defaults stay as they are, so nobody sees kettlebell moves
  until they tick it.
- **Alternatives**: a general "weights" value (rejected: a kettlebell and a dumbbell are different
  moves, and the owner has a kettlebell); a per-exercise "needs equipment" flag (rejected: the
  existing equipment lists do this).
- **Check**: the Profile's `EQUIPMENT` list in `profileSections.tsx` is typed as `HomeEquipment[]`
  but is a plain array, so the compiler won't flag a missing entry; a component test or manual
  check covers it.

## R2. Drawing the kettlebell

- **Decision**: one optional prop, `bell: { hand, hang }`, drawn by `<Figure>` from the
  interpolated pose (so it follows the hands through every move). A pure helper `bellAt` works out
  the handle and body positions and is unit-tested.
  - `hang: 'down'`: the body hangs straight below the hand (deadlift, squat, row, curl, swing).
  - `hang: 'arm'`: the body continues along the forearm, elbow to wrist (press, halo).
  - `hand: 'both'`: the bell is at the midpoint of the two wrists (squat, halo, swing, curl).
- **Rationale**: the two body renderers (Classic, Doodle) stay untouched; thumbnails and the pose
  strip use the same SVG, so they get the bell without extra work. A bell anchored to a wrist can't
  drift from the hand.
- **Alternatives**: bell as extra keyframe points (rejected: doubles the data per pose and drifts);
  an image asset (rejected: needs two styles and scaling; a circle and an arc are enough).
- **Known limit**: in a swing, the bell is drawn hanging from the hands even at the top of the
  swing, where a real bell trails behind the hands. Acceptable for a small figure; the owner
  reviews it, and `hang` can be extended later if it reads badly.

## R3. Applying exercise level

- **Decision**: in `chooseVersion`, an exercise whose level is above the person's gets the same
  version order as a go-easy area: easier, then standard. The order for go-easy, then
  above-level, then advanced is checked in that order.
- **Rationale**: the field has existed since 002 and has never been used (all 75 are beginner), so
  the rule changes nothing for existing exercises (SC-004). Push-up's easier version is the knee
  push-up, which is what a beginner needs.
- **Alternatives**: filter out above-level exercises (rejected: a beginner would never meet them);
  show a warning (rejected: the easier version already does the job).
- **Edge**: an above-level exercise with no easier version is still offered at standard (spec US3
  scenario 3). All twelve new exercises have an easier version (FR-002); for the halo and the
  curl, which the owner did not describe, it is a smaller circle or a lighter bell with fewer reps.

## R4. Which exercises are warm-up and which are main

- **Decision**: Wrist warm-up is `phases: ['warmup']`. Planks, push-up, dip and every kettlebell
  strength move are `['main']`. Kettlebell halo is `['warmup', 'main']`: it is a mobility move that
  suits a warm-up before pressing. Halo and curl are `moderate` (not `gentle`) so that Calm morning,
  which allows only gentle moves, never gets a kettlebell.
- **Rationale**: matches how Bird dog and Wall angels are used today.

## R5. Loaded and worked areas

- **Decision**: `worksAreas` lists the primary area first (the focus feature, 013, will rely on
  that). `loadsAreas` marks areas that carry weight or strain, so Avoid and Go easy apply:
  - Push-up, Plank, Side plank, Chair dip: wrists, shoulders.
  - Wrist warm-up: wrists (gentle range; easier standing version loads them less, same area).
  - Kettlebell deadlift: lowerBack. Goblet squat: knees. Kettlebell row: lowerBack, shoulders.
  - Kettlebell press: shoulders. Kettlebell halo: shoulders. Kettlebell curl: none.
  - Kettlebell swing: lowerBack, shoulders.
- **Rationale**: conservative; a person who avoids an area never gets the move, and a "go easy"
  person gets the easier version.

## R6. Pace and dose defaults

- **Decision**: default pace from technique and dose: planks hold; push-up, squat, deadlift, row,
  press, curl and dip are slow and controlled; wrist warm-up and halo are slow. Kettlebell swing
  sets `pace: 'flowing'` because it is a rhythmic hip drive.
- **Rationale**: matches the existing rule in `paceOf`; one explicit exception.
