# Research: Do a repetition exercise by time

Counts are from the 129-exercise library on 2026-12-26.

## R1. Which exercises qualify

**Decision**: a version counted in repetitions, with exactly two key poses, a slow pace, no ring, and no
note on its count.

**Rationale**: all of this is already recorded, so nothing is tagged by hand, and new exercises qualify
by themselves. It gives 37 exercises in the standard version. A few others qualify in the easier version
only, such as half get-up, so the rule looks at the version in the set. The note on the count leaves out
passing a kettlebell around the body ("each direction"), which can't be held.

**Alternatives considered**: a flag on chosen exercises (content to maintain for every batch); every
repetition exercise (a held kettlebell swing makes no sense).

## R2. Where the times live

**Decision**: an optional `timed` beside the item's `dose`, which keeps the repetitions.

**Rationale**: switching back returns the person's own repetitions and sets without storing them twice.
A device with the previous app version ignores the field, plays the repetitions and keeps the field when
it reorders the set. If an exercise stops qualifying after a content change, the item falls back to its
repetitions.

**Alternatives considered**: replace the dose with a time dose (loses the repetitions; an older version
would run the clock while the figure keeps repeating).

## R3. One clock with a switching point

**Decision**: turn the two times into one time dose with `switchAt`, and work out the position from the
clock.

**Rationale**: the player's timed path already covers the ready view, 3-2-1, pause, both sides, finishing
early and ratings. A position worked out from the seconds left can't disagree with the clock, also after
a pause.

**Alternatives considered**: a new player phase for each position (more states and more ways to be
wrong); two items in a row (asks for Start and a rating twice, and does one position on both sides
before the other).

## R4. The figure

**Decision**: a `stay` prop naming the key pose to be in. The first position looks like the pause
between repetitions: the pose, faint arrows and "Next: …". The move takes 1.5 seconds.

**Rationale**: the person sees what is coming while they hold, and the drawing and captions already exist.
The breath row must change: "Next: Breathe out" would be wrong for a 30-second stay.

**Alternatives considered**: change `holdShare` or the seconds per repetition so that the loop fits the
times (the figure has its own clock and would drift from the player's).

## R5. Sound

**Decision**: ticks on the last three seconds of the first position, then the sound used for changing
sides.

**Rationale**: the person may be face down in a fold. Ticks already mean "about to end", and the change
sound already means "move now".

**Alternatives considered**: a new sound (another thing to learn).

## R6. Starting times

**Decision**: 10 and 20 seconds for strength, 30 and 30 for the rest.

**Rationale**: for stretches both positions are worth staying in. For most strength exercises the first is
the start (lying flat, standing, bell at the shoulder), so half the time would be spent waiting. 20
seconds is the low end for a held strength position such as a plank, and the person can raise it.

**Alternatives considered**: 30 and 30 for all (a glute bridge would be half lying down); a time of 0 for
a position (useful, but a second way to say "hold"; can be added if it's missed).

## R7. Naming the positions

**Decision**: "First position" and "Second position" with a small picture of each.

**Rationale**: the library describes moves ("Lower slowly"), not positions, and those read oddly as names.
The pictures already exist for the pose strip.

**Alternatives considered**: write two names for every qualifying version (over 100 texts).
