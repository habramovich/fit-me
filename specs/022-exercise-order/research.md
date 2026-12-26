# Research: A better order of exercises

Counts come from trial runs on the 129-exercise library (2026-12-26): five profiles, all session types,
10 and 30 minutes, 200 days each. The trial code was not kept.

## R1. Order after choosing, or while choosing

**Decision**: leave the choice of exercises alone and order them in a separate last step.

**Rationale**: the planner's scoring balances focus, variety, level, time and history. The complaint is
about sequence, not about the exercises. A separate step keeps the content of plans identical
(FR-012) and is easy to test. It was enough in the trial:

| Main part, 30 minutes, all equipment | Changes of place, before | After | Plans returning to a place, before | After |
|---|---|---|---|---|
| Calm morning | 4.3 | 2.0 | 186 of 200 | 0 |
| Desk break | 5.6 | 1.8 | 195 of 200 | 0 |
| Strength keeper | 5.5 | 2.3 | 198 of 200 | 0 |
| Weekend longer | 0.1 | 0.1 | 9 of 200 | 0 |
| Cardio | 0 | 0 | 0 of 200 | 0 |

**Alternatives considered**: a score bonus for the current place (changes which exercises appear, and
still leaves strays); limiting a session to two places (less variety, not asked for).

## R2. What a place is

**Decision**: mat, then wall, then chair, else standing, from the version's position and equipment.

**Rationale**: the Position choice (019) counts wall exercises as standing, but the owner named the wall
as a place of its own. The floor wins over the wall, so legs up the wall belongs with the mat work.

**Alternatives considered**: reuse `placeOf` (can't tell the wall from standing); a place for each piece
of gear, such as the kettlebell (more blocks and more changes, not asked for).

## R3. Where the cardio goes

**Decision**: the first block, in the day's order, with 1–3 exercises opens the main part. The cardio
follows it, then any other standing block, then the rest. If no block is that small, a standing block
opens and the cardio goes after its third exercise. Without one, the day's first block is split.

**Rationale**: every cardio exercise is standing. In a first trial without the "other standing block
next" rule, 38 of 200 long Desk breaks went back to standing later. With it, none of the plans did. The
last case, the only one that returns to a place, didn't occur in the trial.

**Alternatives considered**: always open with standing (the first place would hardly vary on cardio
days); allow two small blocks before the cardio (more rules, no gain).

## R4. How cardio reaches the cool-down

**Decision**: one rule in `fitsPhase`, plus ignoring Cool-down picks on cardio.

**Rationale**: the trial found three ways in. Swap and repair allow any exercise in any part. New plans
and Try something new borrow from other parts when they run out. A Cool-down pick on a cardio exercise
put it in 88–100% of Desk break, Strength keeper and Weekend longer plans. All of them go through
`fitsPhase`.

Comparing plans before and after showed one more case of borrowing: without equipment, long Desk break
and Strength keeper plans with an Arms, Back or Mobility focus had cardio in the cool-down (21 of 6,720
plans). These were the only plans whose exercises changed.

A Calm morning has no cardio today only because every cardio exercise is moderate. The rule makes it
certain, also for a gentle one added later.

**Alternatives considered**: remove the stored picks (a change to people's data for no gain).

## R5. Swapping without breaking the order

**Decision**: prefer the same part and block. For any other candidate, look for the nearest position
where the part still follows the order, and leave the candidate out if there is none.

**Rationale**: every swap in the trial had an alternative in the same block, except in some long Desk
breaks for people who like cardio a lot, where the cardio ran out. Those still had valid alternatives
elsewhere. An exercise therefore moves on the plan screen only after many swaps, so the screen needs no
new message. Trying each position is cheap at this size and uses the same check as the tests.

A Cardio session often uses every cardio exercise, so its main part can't be swapped. That is so today.

**Alternatives considered**: arrange the whole part again after each swap (moves exercises the person
didn't touch); only allow the same block (dead ends).

## R6. Varying the first place

**Decision**: shuffle the four places with a seed of its own, made from the plan's seed.

**Rationale**: it is the same on every device and doesn't disturb the draws that choose exercises.
Reshuffle counts up the seed, so it can change the order too. Over 200 days, every place present came
first on some days.

**Alternatives considered**: rotate by weekday (the same session type is often planned on the same
weekday, so it would hardly vary).
