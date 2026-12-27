# Research: A varied Weekend longer

Counts come from trial runs on the current library (2026-12-26), 200 days each, 35 minutes unless stated.
The trial code was not kept.

## R1. Why one type takes over

A main exercise scores +1 when its type is set to Lots, and tai chi scored +1 in a Weekend longer. Most
other differences between exercises are smaller or come and go, so a steady +1 wins nearly every pick
until the type runs out.

## R2. How to spread the types

**Decision**: remove the tai chi preference, and take 1 point off an exercise for each main exercise of
the same type already picked.

| Main part | Yoga and mobility | Types, average | Biggest type in any plan |
|---|---|---|---|
| Yoga and mobility at Lots, today | 65% | 2.9 | 79% |
| Same, without the tai chi preference | 100% | 2.0 | 94% |
| Same, plus one cardio and one strength guaranteed | 86% | 4.0 | 81% |
| Same, plus the spread (chosen) | 40% | 6.0 | 25% |

**Rationale**: 1 point is exactly what Lots adds, so a type set to Lots gets about one more exercise than
the others and then waits its turn. Removing the preference alone makes this profile worse.

**Alternatives considered**: half a point (one type reaches 75% of a 10-minute session); fixed numbers per
type (more rules, and they fail when a type has few exercises that fit).

## R3. Cardio and strength in short sessions

**Decision**: an exercise of a missing guaranteed type gets a large bonus in the main part (100, more than
any other score can add up to), so it is picked first and is the last to be dropped when time is short.

**Rationale**: with the spread alone, 25% of 10-minute and 87% of 20-minute sessions had cardio for the
yoga and mobility profile. With the bonus, 100% had cardio and strength from 10 minutes on, for every
profile tried. At 5 minutes 78–100% had both.

**Alternatives considered**: a separate step that adds missing types afterwards (it would have to fit the
time again).

## R4. Classes and focus

**Decision**: a class of the type, today or attended yesterday, removes the bonus for that type. A focus needs no change, because
it filters the main part before scoring.

**Rationale**: "Lighter on strength" would be wrong next to a strength exercise added on purpose. The
existing test that main exercises mostly fit the focus passed in the trial.

## R5. Swap and repair

**Decision**: no separate rule. They use the same scoring within the tiers of 022 (part, then place).

**Rationale**: in 18 of 18 trial swaps of the only cardio or strength exercise, the first alternative was
of the same type. Sets saved from a Weekend longer lose the tai chi preference in Try something new too,
since it reads the same setting. Its own balance rules are enough there.

## R6. Side effects

The whole unit test suite passed with the trial change. 4,480 plans of the other session types were
identical, and every Weekend longer kept the ordering rules of 022 and its length.
