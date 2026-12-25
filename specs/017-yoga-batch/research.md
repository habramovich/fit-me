# Research: Yoga batches 10 and 11

## R1. Drawing yoga blocks

**Decision**: `Props.blocks?: Block[]`, `Block = { x: number; y?: number; size: 'low' | 'medium' | 'tall' }`.
`x` is the middle of the block, `y` its bottom edge (default 152, the mat top; set it to stack one block on
another). Sizes, width × height in figure units: low 23 × 10, medium 23 × 15, tall 15 × 23. Drawn with the
other furniture, behind the body, and fixed for the whole movement. Classic: filled with a new
`--figure-block` colour; Doodle: paper fill with an ink outline, like the kettlebell.

**Rationale**: One figure unit is about 1 cm (shin 42), so these are a real block's three sides. No pose in
the batch moves a block, so per-keyframe positions aren't needed. The pale chair colour would vanish
against the mat.

**Alternatives**: free rectangles (easy to draw at the wrong scale); blocks that follow a hand (not needed).

## R2. Drawing the strap

**Decision**: `Props.strap?: { hands: 'N' | 'F' | 'both'; foot?: 'N' | 'F' }`. With `foot`, a line from each
holding wrist to the sole (midpoint of ankle and toe). Without it, a line between the two wrists. A pure
`strapLines(pose, strap)` in `geometry.ts` returns the segments for the current pose, so the strap follows
the limbs. Drawn over the body, 3 units wide, in a new `--figure-strap` colour; ink colour in Doodle.

**Rationale**: Only two poses use it: Lying hamstring stretch (hands to foot) and Cow-face arms (hand to
hand). Both are straight, taut lines.

**Alternatives**: a drawn loop with a buckle (too small to read on a phone).

## R3. The With blocks / With a strap line

**Decision**: `Version.withGear?: { gear: 'strap' | 'block'; text: string }`. The label comes from the gear
("With blocks:", "With a strap:"). It is on the version, not the exercise.

**Rationale**: The line must be true for the version it is shown with (FR-007). Forward fold's harder
version holds the elbows and Low lunge's easier one is standing: hands on blocks doesn't apply there. A
field per version needs no extra rule; versions without one show nothing.

**Alternatives**: one line per exercise plus a list of versions (two places to keep in step).

## R4. Who sees the line

**Decision**: Only where `profile.equipment` includes the gear. The exercise page already has the profile.
The player gets a new `equipment` prop from the three places that open it (`Shell`, `PlanPlayer`,
`SetPlayer`), default empty. In How to it comes after Take care and before the range. On the exercise page
it follows the steps, before Take care. The Review page shows every line, whatever the profile.

**Rationale**: A prop is how `askRating` already gets there. The line does not open How to by itself: the
first-time rule (016) is unchanged.

## R5. Missing gear never gives a harder version (FR-006)

**Decision**: No planner change. The content is set up so the rule holds, and a test proves it: for each new
exercise, every level, go-easy on and off, and every combination of mat, chair, wall, strap and blocks, the
chosen version ranks no higher than the one chosen with everything.

`chooseVersion` tries easier → standard (above the person's level, or go easy), standard → easier → harder,
or harder → standard → easier, and takes the first whose equipment the person has. So the content rule is:

- The easier version needs nothing the standard one doesn't, unless the pose is a beginner one that loads no
  area (then easier is never preferred): Legs up the wall, calves on a chair.
- If the harder version needs less than the standard one, the easier version must need no more than the
  harder one: Camel.

**Alternatives**: change the planner's last-resort fallback for everyone (alters existing plans, and the
kettlebell row's agreed behaviour; can be its own change).

## R6. Long restful holds

**Decision**: Targets 60–120 s, ranges up to 180 s (300 s for Legs up the wall and Body-scan relaxation).
The library's limit is already 300 s and the player and planner treat them as any hold.

**Rationale**: The planner stretches holds within their range to fill a session, so a long cool-down hold can
grow when a plan is short of time. That suits a restful pose. In short sessions it shrinks to the minimum,
so minimums stay at 30–60 s.

## R7. Body-scan relaxation last

**Decision**: Tag it `breathing`. `makePlan` already moves a breathing exercise to the end of a Calm
morning's cool-down.

**Rationale**: No new ordering rule. If a plan has two breathing exercises in the cool-down, the first is
the one moved; accepted.

## R8. Two batches, two merges

**Decision**: Batch 10 (story 1) needs only the blocks drawing. Batch 11 (story 2) adds the strap. Story 3
needs Triangle and Crescent lunge from batch 10. Merge after story 1, then after stories 2 and 3.

**Rationale**: Constitution II. 22 figures are too many to review at once, and merging publishes.

## R9. Hard figures

**Decision**: Views are in [data-model.md](data-model.md). Known risks and what to try first:

| Pose | Risk | First try |
|---|---|---|
| Half moon | Hips stacked sideways don't show in side view | Front view, torso level, top leg out to the side |
| Pigeon | The front shin crosses the body | Side view, near knee forward, shin short toward the far hip |
| Cow-face arms | The strap is behind the back | Side view, strap just behind the back's outline |
| Reclined bound angle | Knees fall toward the viewer | Side view, near knee low on its block, thigh drawn short |
| Happy baby | Limbs overlap | Side view on the back, shins upright, hands at the feet |

If one still can't be read in four key poses, raise it at review; the owner may drop it.
