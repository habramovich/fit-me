# Research: Focus sets

## R1. How an exercise is matched to a focus

- **Decision**: derive it, never tag it. `focusFit(e, focus)` returns 2 when the exercise's first
  `worksAreas` entry belongs to the focus (or, for Balance, it has the `balance` tag; for Mobility &
  stretching, its technique is mobility or stretching), 1 when a later area belongs (for Mobility &
  stretching: gentle yoga), else 0.
- **Rationale**: 87 exercises already carry ordered body areas, so no content changes and new
  exercises are classified automatically. AGENTS.md already tells authors to list the primary area
  first (added in 012).
- **Alternatives**: a `focus` field on every exercise (rejected: 87 edits, drifts out of date,
  duplicates `worksAreas`); fitting by any listed area only (rejected: nearly everything works
  "core" or "shoulders" as a secondary area, so the filter would mean little).
- **Check on the real library** (87 exercises; "full + partial" fits):

| Focus | Whole library (full + partial fits) | Fully fitting main-phase exercises (Strength keeper, default profile) | Notes |
|---|---|---|---|
| Legs & glutes | 30 + 24 | 23 | |
| Core | 7 + 30 | 6 | smallest pool with Back and Arms |
| Back | 12 + 38 | 5 | |
| Neck & shoulders | 24 + 29 | 19 | |
| Chest & arms | 8 + 14 | 6 | |
| Balance | 20 + 0 | 20 | |
| Mobility & stretching | 22 + 13 | 14 | |

  Under Calm morning (gentle only) and Desk break (chair, wall, no equipment) every focus still has
  at least three fully fitting exercises (lowest: Core 3, Chest & arms 4 on Calm). So the fallback
  of FR-005 only appears when the person's avoid areas or techniques remove most of a pool.
  Back (5), Core (6) and Chest & arms (6) have small main pools. **Measured** on 40 days × 2
  generations × 2 profiles (20-minute plans, 6–10 main exercises): the share of fully fitting main
  exercises is 100% for Legs & glutes, Balance and (in Strength keeper / Weekend) Neck & shoulders
  and Mobility; Core 64–85%, Back 53–86%, Chest & arms 54–87% in Strength keeper and Weekend;
  and only 10–50% for Core, Back and Chest & arms in Desk break and Calm morning, where there are
  3–4 fully fitting exercises for 6–9 main items. Every main exercise fits at least partly in all of
  them. So SC-001 asks for every main exercise to fit, and 60% fully fitting in Strength keeper and
  Weekend longer.

## R2. How the planner uses a focus

- **Decision**: in the main part, skip candidates with fit 0 (unless the fallback applies) and give
  fit 2 a score of +4.5 and fit 1 a score of +0.5; in warm-up and cool-down give fit ≥ 1 +1.5 and
  filter nothing. The reason string is "Today's focus: core", ranked above other reasons.
- **Rationale**: the +4.5/+0.5 gap (4.0) is well above the seeded jitter (up to 1.2) and the
  other bonuses (newness +2.5, favourites +1.5), so fully fitting exercises are used first unless
  the person's own rules say otherwise. The warm-up and cool-down stay
  varied, and a Core plan can still start with Pelvic tilts or end in Child's pose.
- **Alternatives**: a hard filter everywhere (rejected: a Back plan with no stretches or warm-up
  is worse, and the spec says "nudged"); score only, no filter (rejected: the spec requires every
  main exercise to fit).
- **Existing profile focus areas** keep their +1.5 per area (max 2); they stack with the session
  focus, so the person's own areas still help among equally fitting exercises.

## R3. Fallback

- **Decision**: when fewer than three main-capable candidates have fit ≥ 1 for this person,
  session type and day, do not filter; keep the bonuses; add the note
  "Few <focus> exercises fit your equipment and settings, so some others are mixed in." The
  threshold is the planner's existing `MIN_CANDIDATES` (3).
- **Rationale**: a plan with a note is better than "no plan"; three is the planner's own minimum.
  Never returning `insufficient` because of a focus keeps the existing meaning of `insufficient`.
- **Swap and repair**: they use the same context, so the filter (or the fallback) applies the same
  way and a swapped-in main exercise fits the focus.

## R4. Full body must be identical

- **Decision**: the focus changes nothing when it is Full body or the session type is Cardio: the
  seed string is unchanged (the `|focus` suffix is added only otherwise), no bonus, no filter, no
  note, and `planId` is unchanged.
- **Rationale**: SC-002 and FR-006 demand it; the existing plan tests double as a regression check,
  and a new test compares Full body plans with plans made without the `focus` field.

## R5. Kept plan identity

- **Decision**: id `{routine}-{minutes}` for Full body (as now), `{routine}-{minutes}-{focus}`
  otherwise. `KeptPlan.focus` is read as Full body when the field is absent.
- **Rationale**: plans kept before this feature keep their ids and stay Full body with no
  migration; each focus gets its own kept plan (US1 scenario 11). The `latestUnused` logic on Today
  works unchanged because it looks at all kept plans.
- **Rules**: `plans` already validates `routine`; add `get('focus', 'full') in [...]`. The id is
  not validated today and stays that way.
- **Session records** keep `plan:<routine>`: progress, mood and the schedule's attendance check do
  not need to know the focus.

## R6. Starter sets are static data

- **Decision**: a module of eight `StarterSet` objects built from exercise ids, versions, phases
  and doses; no Firestore collection; copied into the person's sets on request.
- **Rationale**: they are content like the exercise library (constitution: static data in the
  repo). A test proves every id and version exists, every phase is allowed for the exercise, every
  dose is inside its range, each is 12–18 minutes, and each main exercise fits the focus.
- **Alternatives**: store starters in Firestore (rejected: needs a collection, rules and seeding
  for nothing); generate them with the planner at runtime (rejected: the point is a fixed, reviewed
  routine; plans are the adaptive option).
- **Source string**: `starter:<id>`. `freshen` reads only `plan:` sources to find a routine
  character, so a copied starter works with "Try something new" like a manual set.

### Draft contents (amounts are tuned in tasks to land in 12–18 minutes)

| Starter | Warm-up | Main (all fit the focus) | Cool-down |
|---|---|---|---|
| Legs & glutes | hip circles, calf raises | sit-to-stand, split squat, glute bridge, wall sit, side-lying leg lifts | hamstring stretch, standing thigh stretch, calf stretch, figure four |
| Core | pelvic tilts, cat-cow | dead bug, bird dog, plank, side plank, seated side bend | child's pose, supine twist, knee to chest |
| Back | cat-cow, shoulder rotations | superman, prone W raises, sphinx, bird dog, upper-back hug | child's pose, supine twist, knee to chest |
| Neck & shoulders | shoulder rolls, chin tucks | wall angels, downward dog, circling arms, rowing the boat, flying like a wild goose | neck side stretch, cross-body shoulder stretch, puppy pose |
| Chest & arms | wrist warm-up, shoulder rolls | wall push-up, push-up (easier), chair dip, broadening the chest, spreading the wings | chest opener, cross-body shoulder stretch, puppy pose |
| Balance | ankle circles, hip circles | tree pose, single-leg balance, golden rooster, warrior two, tai chi commencement | calf stretch, forward fold |
| Mobility & stretching | hip circles, shoulder rotations, cat-cow | standing side stretch, side lunge stretch, hamstring stretch, standing thigh stretch, cross-body shoulder stretch, seated spinal twist | child's pose, knee to chest, supine twist |
| Kettlebell basics | kettlebell halo, hip circles | deadlift, goblet squat, row, press, swing (easier) | hamstring stretch, chest opener, child's pose |

All but Kettlebell basics need only a mat, chair or wall.

## R7. Library filter

- **Decision**: a second chip group "Focus" (Any plus the seven focuses) next to the technique
  chips; the list is filtered by `focusFit > 0` and sorted fully fitting first (stable, so the
  library's own order holds inside each group). It uses the same filter in "add to a set" mode.
- **Rationale**: one pure function (`byFocus`) shared with starter tests; no new state beyond a
  `useState`.

## R8. Day-seeded behaviour in tests

- **Decision**: any new test that depends on a plan or suggestions made "today" pins the date
  (`vi.setSystemTime`), and the planner's focus tests sweep many dates instead of trusting one.
- **Rationale**: 012's SetView test failed in CI on certain days (the first Replace overlapped the
  first Add) and passed locally. The same trap applies to plans: jitter is seeded by the day.
