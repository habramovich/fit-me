# Research: Plan a session by position

Counts come from a trial run on the 129-exercise library (2026-12-26): five profiles, all session
types, lengths from 5 to 45 minutes, 14 days each. The trial code was not kept.

## R1. Which positions to offer

**Decision**: Standing, Chair and Mat, where Mat joins kneeling, lying and sitting on the floor.

**Rationale**: with a mat, chair and wall, a Strength keeper has 67 standing, 32 seated, 22 lying and 12
kneeling exercises to choose from. Kneeling has 4 warm-ups, too few to vary. To the person, the
difference is whether they have to get down on the floor.

**Alternatives considered**: the four stored positions as they are (kneeling can't fill a session, and
butterfly and boat pose would turn up in a chair session); "No floor" instead of Standing and Chair
(it's what Desk break does, and it isn't "standing only").

## R2. Telling a chair from the floor

**Decision**: a seated version that needs a mat is on the mat; any other seated version is on a chair.

**Rationale**: today every seated version lists either a chair or a mat, and only butterfly and boat pose
list a mat. A content test keeps it that way, so new exercises can't be misplaced silently.

**Alternatives considered**: a new stored position "floor-seated" (touches the content model for two
exercises).

## R3. Which version to use

**Decision**: find the usual version first, then accept only versions in the position that are not
harder than it.

**Rationale**: FR-004. Without the limit, Mat only would give a person the harder, kneeling kettlebell
halo, and Standing only would give someone going easy on an area the standard version in place of the
seated easier one. Easier versions matter for Chair only: 25 of its 31 exercises are seated versions of
exercises that are normally done standing, kneeling or lying.

**Alternatives considered**: filter the versions and take the first match, as for equipment (can give a
harder one); use only the usual version (leaves Chair only with 6 exercises).

## R4. Strict or relaxed when exercises run out

**Decision**: never leave the position. The plan gets shorter, or can't be made.

**Rationale**: the focus is a wish, so mixing in others is fine. A position is often a condition: no room,
no mat, or no wish to kneel. In the trial, every offered combination filled 5 to 20 minutes for all
five profiles. The shortfalls were at 30 and 45 minutes for Mat only and at 45 for Chair only.

**Alternatives considered**: relax it in the warm-up and cool-down (breaks the word "only").

## R5. Which combinations to offer

**Decision**: list the places on each session type: all three for Calm morning, Strength keeper and
Weekend longer; standing and chair for Desk break; standing for Cardio.

**Rationale**: in the trial, the combinations left out could never make a plan. Every cardio exercise is
standing, and Desk break allows neither kneeling nor lying, nor a mat. Written out, the table is easy to
read, and a test checks it against the planner in both directions.

**Alternatives considered**: work it out by planning on every change (slower, and hard to explain);
offer everything (dead ends).

## R6. Seed

**Decision**: the position doesn't join the seed.

**Rationale**: the seeded variety is drawn for every exercise in the library, whether it is eligible or
not, so different positions already give different plans. Any position stays identical without a
special case.

## R7. A kept plan that can't be repaired or remade

**Decision**: report "not enough exercises" when every item of a kept plan is unusable and a new plan
can't be made.

**Rationale**: `useKeptPlan` reports that only when there is no kept plan, so this case shows "Planning…"
forever. It was nearly unreachable before; removing the chair after making a Chair only plan reaches it.

**Alternatives considered**: delete the kept plan (loses it if the chair is put back).
