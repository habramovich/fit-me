# Research: Kettlebell batch 9, Take care notes, strap and blocks

## R1. Shape of the Take care note

**Decision**: `Exercise.caution: string` (required) and `Version.caution?: string` (replaces the
exercise's for that version). Plain text, one or two sentences, at most 180 characters.
`cautionOf(exercise, version)` in `src/exercises/index.ts` returns the one to show, like
`equipmentOf` and `paceOf`.

**Rationale**: Every exercise needs one (FR-001); only a few versions differ (harder row,
half-kneeling halo). The same "exercise default, version override" pattern already exists for
equipment, position and pace.

**Alternatives considered**: a list of bullet points (longer, and it competes with the cues);
generating text from `loadsAreas` ("Careful with your knees"): too vague to help; a required
note on every version: mostly duplicates.

## R2. How a note is written

**Decision**: See [contracts/take-care.md](contracts/take-care.md). In short: start with when to
skip or stop, then one thing to watch, optionally how to make it easier. Plain words, second
person, no diagnosis, no "consult your doctor" boilerplate on every exercise.

**Rationale**: A person's history is unknown to the app; the note has to be useful in two seconds on a phone.

## R3. Showing the note the first time (US1, option B)

**Decision**: The player's How to panel lists **Take care** first, then the range and cues. For an
exercise the person has never finished before, How to **starts open**; otherwise it starts closed
as today (014). "Never finished before" is the rule 014 uses for the rating: not in the person's
past sessions, and not done earlier in this session.

To know that even when the person asks for a rating after every exercise (`askRating: 'all'`),
`usePlayer` now always reads the past sessions, and the machine keeps the rating choice apart:
`PlayerState.askAll: boolean`. A new pure `isFirstTime(s)` holds the rule; `asksRating(s)`
becomes `s.askAll || isFirstTime(s)`.

How to opens only once the history is known: while it is loading, or if the read fails
(`known === null`), the panel stays closed as in 014. How to stays keyed by the exercise (014) and
decides its open state once, the first time the history is known while that exercise shows; it is
not remounted when the history arrives (a remount would lose a tap made in the meantime), and it
never closes by itself.

*Changed during implementation*: the first draft opened the panel while the history was unknown,
"erring on the side of showing". That opened How to for every exercise when the read failed, and
remounting the panel on arrival lost taps; the rule above replaced it. The player already gives How to its space
by shrinking the figure on short screens (014), so opening it doesn't move the controls.

**Alternatives considered**: a separate banner above the controls (moves the layout); the ready
view only (rep exercises have no ready view since 015); a sheet that must be dismissed (one more
tap on every new exercise).

## R4. Moving safety text out of cues and steps (FR-003)

**Decision**: Chair dip, Shoulder rotations, Wall angels and Wrist warm-up lose "pain-free",
"stop if … pinch" and similar from their steps and cues; the same advice goes in their notes. The
library test fails if any step or cue matches `/\b(pain|painful|pinch|pinches|stop if)\b/i`.

**Rationale**: One place for safety; the test keeps it that way for later batches.

## R5. Strap and blocks

**Decision**: `Equipment` gains `'strap'` and `'block'`. Labels: Profile "Yoga strap", "Yoga
blocks"; exercise pages the same. They are added to the `EQUIPMENT` list in
`profileSections.tsx`, which both Setup and Profile use. Defaults stay mat, chair, wall.

The planner needs no change: `chooseVersion` already skips a version whose equipment the person
lacks, for any value. A test with a stand-in exercise whose harder version needs a block proves
it (no real exercise uses them yet).

**Rationale**: FR-009, FR-010 with the smallest change. Profile data is additive, the schema version
stays, and the Firestore rules don't validate equipment values.

## R6. Finding exercises by equipment (FR-008)

**Decision**: `searchExercises` also matches the labels of the equipment of the exercise and of
all its versions (not "No equipment").

**Rationale**: The Library has no equipment filter; search already covers name, technique and
body areas, so this is one more line in its haystack.

**Alternatives considered**: an equipment filter chip row: more UI for one need.

## R7. Passing the bell from hand to hand (Around the world)

**Decision**: `Props.bell` gains an optional `at: BellHand[]`, one per keyframe, where `BellHand`
is `'N' | 'F' | 'both' | 'back'`. `'back'` is both hands behind the body: the bell is drawn before
the body. When `at` is set it overrides `hand`; between two keyframes the bell's handle and body
move in a straight line from one anchor to the other, using the transition's eased progress, and
the draw order switches halfway. A pure `bellAtPhase(spec, pose, transition, k)` in
`geometry.ts` does this and is unit-tested; `bellAt` stays as is.

**Rationale**: The bell is drawn outside the two body renderers (012), so both styles, thumbnails
and the pose strip get it with one change. Only Around the world needs it now; get-up and windmill
keep one hand.

**Alternatives considered**: drawing the bell on the ring's dot (ties the bell to the hoop, and the
hands would not hold it); leaving the exercise out.

## R8. Harder versions of the seven, and equipment per version

**Decision**:

| Exercise | Harder version | Version overrides |
|---|---|---|
| Kettlebell row | Bent-over row, no chair, free hand on the thigh | `equipment: ['kettlebell']`, own caution (lower back) |
| Kettlebell swing | One-arm swing, per side | dose `perSide: true` |
| Goblet squat | 3-second pause at the bottom | none |
| Kettlebell deadlift | Suitcase deadlift: bell at one side | dose `perSide: true`, bell `hand: 'N'` |
| Kettlebell halo | Half-kneeling halo | `equipment: ['kettlebell', 'mat']`, `position: 'kneeling'` |
| Kettlebell press | 3-second lowering | none |
| Kettlebell curl | Hammer curl, one hand, per side | dose `perSide: true`, bell `hand: 'N'`, `hang: 'arm'` |

The exercise page shows the selected version's equipment (`equipmentOf`), so the harder row says
Kettlebell only.

**Rationale**: FR-007; the version overrides already exist (012).

## R9. Single-leg deadlift's easier version

**Decision**: The free hand rests on a chair back; the bell stays in the other hand. Easier
equipment: `['kettlebell', 'chair']`.

**Rationale**: 012's rule that every version of a kettlebell exercise needs one (planner and the
library test rely on it). A bodyweight single-leg deadlift will be its own exercise in a later batch.

## R10. Order, batch and plans

**Decision**: The ten exercises are appended after `kettlebellSwing` as `// Batch 9 (016)`, with
`batch: 9`. Plans that contain none of the ten and none of the seven kettlebell exercises are
unchanged (SC-005). An advanced profile now gets the harder version of the seven, as it does for
every exercise that has one.

## R11. Owner review

**Decision**: The review page (`#/review`) shows each version's Take care note under its cues, so
the owner reviews notes and figures together on the `batch-9` preview channel. All batches carry
notes now, so the owner can review the notes of the older exercises batch by batch.
