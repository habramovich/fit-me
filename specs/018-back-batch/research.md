# Research: Back batch 12

## R1. Showing which way a hand points

**Decision**: An optional fingertip point, `Limbs.fi`. When a pose has it, a short line is drawn from the
wrist to it. It needs to be in every key pose of a figure or in none, for that side.

**Rationale**: Forearm stretch is two positions of the hand: fingers up, then fingers down. Limbs end at
the wrist today, so both would look the same. No other exercise in the batch needs it.

**Alternatives**: rely on the other hand being above or below the wrist (a small difference on a phone);
draw hands on every figure (changes all 119 exercises).

## R2. Staying in a pose during repetitions

**Decision**: An optional `FigureSpec.holdShare`: the share of each step spent still in the pose, 0 to 0.8.
The default stays 0.25. It affects only the slow pace. A repeated side-view figure with a `holdShare` of 0.6
or more may leave out `breath`, because each pose lasts longer than one breath.

**Rationale**: Today three quarters of each step is movement. A six-second neck press would drift for over
four seconds and press for less than two, which suggests a moving head (spec, edge cases). With 0.7 the hand
arrives in under two seconds and presses for about four.

**Alternatives**: extra identical key poses (figures are limited to four, and Neck presses uses all four); a
timed hold (shows only one of the positions).

## R3. The strap in front of and behind the body

**Decision**: `Props.strap.at`, one entry per key pose, `'front'` or `'back'`, like the passed kettlebell
(016). The strap is drawn behind the body while moving to, holding or leaving a `'back'` pose. Front view,
four key poses: at the thighs, overhead, behind the hips, overhead.

**Rationale**: In side view the strap is seen end-on and vanishes, so the front view is the only one that
shows it (FR-006). There, the hands are in the same place in front and behind; only the strap crossing in
front of or behind the hips tells them apart. The change happens overhead, where the strap touches nothing.

**Alternatives**: side view (no visible strap); stop overhead (that is the easier version).

## R4. Views and hard figures

**Decision**: Keep to the side and front views.

| Exercise | View | Key poses | Start from | Risk |
|---|---|---|---|---|
| Kneeling hip stretch with a reach | side | tall kneeling lunge; hips forward, back-leg arm up | `low-lunge` | low |
| Thread the needle | side | all fours; shoulder and head down, near arm along the mat under the chest | `wrist-warm-up` | the arm points away from the viewer, so it is drawn short |
| Open book | front | side-lying, arms together; top arm up; top arm open behind, chest and head turned | `side-plank` | the open arm points away from the viewer |
| McGill curl-up | side | lying, one knee bent, hands under the lower back; head and shoulders up a little | `dead-bug`, `glute-bridge` | the lift is small; exaggerate it slightly |
| Prone Y and T raises | side | down, arms forward; Y lift; down; T lift | `prone-w-raises` | in the T the arms point at the viewer; labels name each shape |
| Upper-back stretch over a chair | side | sitting tall, hands behind the head; upper back over the chair back | `SIDE_SEATED` | hips further back on the seat than the base pose, so the back meets the chair |
| Neck presses | front | hand on the forehead; both hands behind the head; right hand on the side; left hand on the side | `neck-side-stretch` | the head must be at the same point in all four |
| Forearm stretch | side | arm forward, fingers up; fingers down; the other hand draws them in | `SIDE_STANDING` | overlapping hands |
| Leg swings | side | near leg forward; near leg back | `heel-flicks` | keep the forward foot clear of the wall |
| Shoulder pass-through | front | see R3 | `FRONT_STANDING` | arm length must stay plausible at a wide grip |

**Rationale**: Open book and the T would be clearest from above, but a top-down view needs its own mat, head
and body drawing for two exercises.

**If a figure still can't be read**: the T moves to the steps only, and Open book is dropped, as the spec's
assumptions allow. The owner decides at review. A top-down view can be its own feature later.

## R5. Missing gear never gives a harder version (FR-004)

**Decision**: No planner change. Every version of an exercise needs the same gear, except the easier Kneeling
hip stretch, which needs none. The existing test over every gear combination covers batch 12 already.

**Rationale**: 017's rule of thumb: the easier version needs nothing the standard one doesn't.

## R6. Leg swings and the wall

**Decision**: Stand facing the wall at arm's length, a hand on it. The leg swings mostly back, and only a
little forward.

**Rationale**: The wall has to be visible (FR-006), and a wall beside the person can't be drawn in side view.
With a 60-unit reach and an 84-unit leg, a 25° forward swing clears it.

**Alternatives**: side-to-side swings facing the wall (front view, where the wall can't be shown).

## R7. Corrections to the spec

- **Neck presses** is standing, "or sitting tall" in the steps. A seated figure needs a chair, while the spec
  says no gear. This is how Neck side stretch works, and it suits a later "standing only" choice.
- **Forearm stretch** says fingers up, then fingers down, instead of palm up and palm down. They are the same
  two stretches, and the words now match what the figure can show.

## R8. Where each one appears

**Decision**: Use phases, intensity and areas only; no new tags. McGill curl-up and Prone Y and T raises are
moderate strength for the main part. The rest are gentle.

**Rationale**: Desk break allows standing or seated with no gear, a chair or a wall, so it can pick four of
story 2's five without a rule change. Leg swings don't get the `balance` tag: a hand stays on the wall.
