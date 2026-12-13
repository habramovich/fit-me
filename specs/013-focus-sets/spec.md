# Feature Specification: Focus sets

**Feature Branch**: `013-focus-sets`

**Created**: 2026-12-13

**Status**: Draft

**Input**: Owner request: offer focus sets (legs, shoulders, back, core, etc.) with the best
classification. Owner answers: the classification is eight focuses, with "Mobility & stretching"
in place of a separate Hips focus; focus works in two ways, a Focus choice when planning a session
and ready-made starter sets that can be copied and edited. The strength batch (012) added the
push-up, planks, chair dip, wrist warm-up and kettlebell moves so Core, Back and Chest & arms have
enough strength content to support this.

## The eight focuses

| Focus | What it covers | Fits fully when an exercise's main body area is… |
|---|---|---|
| Full body | No focus: sessions work as they do today | (default; everything fits) |
| Legs & glutes | Thighs, hamstrings, glutes, calves, ankles, hips | quads, hamstrings, glutes, calves, ankles or hips |
| Core | Abdominals and trunk stability | core |
| Back | Upper and lower back | upper back or lower back |
| Neck & shoulders | Neck, shoulders | shoulders or neck |
| Chest & arms | Chest, arms, wrists | chest, arms or wrists |
| Balance | Standing balance and stability | the exercise is a balance exercise |
| Mobility & stretching | Moving and holding joints through their range | the exercise's technique is Mobility or Stretching |

An exercise fits a focus **partly** when a body area it works other than its main one belongs to
the focus (for Mobility & stretching: a gentle yoga exercise). Balance and Full body have no
partial fit. The main body area is the first one listed for each exercise.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Plan a session around a focus (Priority: P1)

The owner wants a leg day. On Today, between "What kind of session?" and "How much time?", a new
**Focus** choice shows the eight focuses, with Full body selected. She picks Strength keeper, Legs &
glutes and 20 minutes. The plan has a warm-up, a main part made of leg and glute exercises, and a
cool-down. Each main exercise says why it is there ("Today's focus: legs & glutes"). Everything
else still applies: her equipment, areas she avoids or goes easy on, favourites, and what she did
yesterday.

**Why this priority**: it is the request itself, and it works with the existing session types,
sets and player.

**Independent Test**: On Today pick each focus in turn with a Strength keeper plan and look at the
main part of each plan: every main exercise fits the chosen focus. Pick Full body: the plan is the
same as it was before this feature.

**Acceptance Scenarios**:

1. **Given** Today, **When** the session type is anything but Cardio, **Then** a Focus choice with
   the eight focuses is shown, Full body selected.
2. **Given** the session type Cardio, **Then** the Focus choice is not shown and the plan ignores
   focus.
3. **Given** a focus other than Full body, **When** the plan is made, **Then** every exercise in
   the main part fits the focus (fully or partly), and fully fitting exercises are preferred.
4. **Given** a focus, **When** the plan is made, **Then** the warm-up and cool-down lean toward the
   focus where suitable exercises exist, but are not required to fit it.
5. **Given** the person avoids an area, goes easy on one, lacks equipment, or has marked an
   exercise "not for me", **When** a plan is made for any focus, **Then** those rules apply exactly
   as for a plan without a focus.
6. **Given** a focus with fewer than three suitable exercises for this person (for example Chest &
   arms with no equipment and wrists set to Avoid), **When** the plan is made, **Then** it fills the
   main part from other exercises and shows a note saying so, instead of failing.
7. **Given** Full body, **When** a plan is made, **Then** it is identical to the plan made before
   this feature for the same person, day and settings.
8. **Given** a plan made with a focus, **When** the person sees it again later (the planned-session
   card on Today, Review, Start, or after reopening the app), **Then** it is the same plan and shows
   its focus.
9. **Given** a plan with a focus, **When** the person saves it as a set, **Then** the suggested set
   name includes the focus.
10. **Given** plans the person kept before this feature, **Then** they still open and play, and are
    treated as Full body.
11. **Given** the same session type and length with two different focuses, **Then** each has its own
    kept plan; choosing one never replaces the other.

---

### User Story 2 - Ready-made starter sets (Priority: P2)

Some days the owner just wants something good to start with and then tweak. Next to "Build a set
from scratch" on Today, a new **Starter sets** link opens a list of ready-made sets: one for each
focus except Full body, and **Kettlebell basics**. Each card shows how long it takes and which
exercises are in it. She taps **Add to my sets** on "Core starter", and it appears under Your sets,
where she can change the order, amounts or exercises and play it like any of her sets.

**Why this priority**: it gives a predictable starting point per focus, and covers people who want
a fixed routine rather than a daily-varied plan. It is separate from planning, so it ships alone.

**Independent Test**: Open Starter sets, add two of them, see them under Your sets, edit one and
play the other. Open Starter sets with and without a kettlebell in the profile and compare the
Kettlebell basics card.

**Acceptance Scenarios**:

1. **Given** Today, **When** the owner taps Starter sets, **Then** she sees eight sets: Legs &
   glutes, Core, Back, Neck & shoulders, Chest & arms, Balance, Mobility & stretching and Kettlebell
   basics.
2. **Given** a starter set, **Then** it has a warm-up, a main part and a cool-down, takes between 12
   and 18 minutes, and every exercise in its main part fits its focus.
3. **Given** a starter set card, **Then** it shows its name, a one-line description, its length and
   the list of its exercises.
4. **Given** the profile has no kettlebell, **When** Starter sets opens, **Then** the Kettlebell
   basics card says "Needs: kettlebell"; the other seven starter sets need only a mat, chair or wall.
5. **Given** a starter set that includes an exercise loading an area the person avoids, **Then** its
   card says so ("Includes exercises that load your wrists"). Adding it is still allowed.
6. **Given** the person taps Add to my sets, **Then** a copy appears under Your sets, opens for
   editing, and plays like any set. Changing the copy never changes the starter set.
7. **Given** the same starter set is added twice, **Then** two separate sets exist, so nothing is
   overwritten.

---

### User Story 3 - Find exercises by focus in the Library (Priority: P3)

In the Library the owner wants to see "what do I have for the back?". A focus row of chips sits
beside the technique chips. Choosing **Back** lists the exercises that fit it, the ones whose main
area is the back first.

**Why this priority**: it helps browse and build sets by hand, but plans and starter sets work
without it.

**Independent Test**: In the Library choose each focus: the list is the fully fitting exercises
first, then the partly fitting ones; clearing it shows everything.

**Acceptance Scenarios**:

1. **Given** the Library, **When** a focus is chosen, **Then** only exercises that fit it (fully or
   partly) are listed, fully fitting ones first.
2. **Given** a focus and a technique chip or a search, **Then** both apply together.
3. **Given** a focus with no matching exercise after the other filters, **Then** the list says so
   instead of being blank.
4. **Given** the Library opened to add to a set, **Then** the focus chips work the same way.

---

### Edge Cases

- A person with wrists set to Avoid chooses Chest & arms: push-ups, planks and dips are skipped, and
  if fewer than three exercises remain, the plan is filled from others with a note.
- The person picks Balance on Calm morning: only gentle balance exercises are eligible, as the
  session type already limits intensity.
- The person picks a focus on Desk break: only seated or standing exercises that need no equipment
  beyond a chair or wall are eligible, as the session type already limits them.
- A focus chosen on Today is forgotten when the person leaves Today; the next visit starts at Full
  body. A kept plan keeps its own focus.
- Planned home sessions on the Schedule (010) stay Full body: they carry a session type and length
  only.
- A person who changes a kept plan's focus is making a new plan; the old one stays kept.
- Offline: planning with a focus, starter sets and the Library filter all work without a connection,
  as the rest of the app does.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer the eight focuses in the table above, with the stated meaning of
  "fits fully" and "fits partly", derived from each exercise's body areas, technique and tags
  without any exercise being tagged by hand.
- **FR-002**: Today MUST show a Focus choice between the session type and the time choice, with Full
  body selected by default, and MUST NOT show it for Cardio.
- **FR-003**: A plan made with a focus other than Full body MUST have a main part in which every
  exercise fits the focus, preferring fully fitting exercises; its warm-up and cool-down MUST favour
  focus-fitting exercises where suitable ones exist but MAY include others.
- **FR-004**: A plan with a focus MUST apply the same rules as a plan without one: equipment, areas to
  avoid, areas to go easy on, "not for me" marks, favourites, recent history, session type, length
  and the person's level.
- **FR-005**: When fewer than three exercises in a plan's main part could fit the focus for this
  person, the plan MUST fill the main part from other exercises and MUST show a note saying that few
  exercises fit.
- **FR-006**: A plan with Full body MUST be identical to the plan the app made before this feature
  for the same person, day, session type, length, settings and history.
- **FR-007**: Each main exercise in a plan with a focus MUST show that focus as its reason.
- **FR-008**: A plan MUST be kept with its focus, once per session type, length and focus. A plan the
  person has seen MUST NOT change when the library or the planner changes (as today). Plans kept
  before this feature MUST open and play unchanged and count as Full body.
- **FR-009**: The planned-session card on Today and the plan screen MUST show the plan's focus when
  it is not Full body; the Start, Review, Swap and Reshuffle actions MUST keep the focus, and a
  swapped-in exercise MUST also fit the focus when the plan had one.
- **FR-010**: Saving a plan as a set MUST suggest a name that includes its focus.
- **FR-011**: The app MUST offer starter sets as listed under User Story 2: one for each focus except
  Full body, plus Kettlebell basics. Each MUST have a warm-up, a main part and a cool-down, take 12
  to 18 minutes, and have every main exercise fit its focus.
- **FR-012**: Starter sets MUST be reachable from Today next to "Build a set from scratch", and each
  card MUST show its name, description, length and exercises.
- **FR-013**: A starter set card MUST say "Needs: kettlebell" when the profile has no kettlebell, and
  MUST say when it includes exercises loading an area the person avoids. Adding is allowed in both
  cases.
- **FR-014**: Adding a starter set MUST create an independent copy among the person's sets, which can
  be edited, renamed, played and deleted like any set. A starter set MUST NOT change when a copy is
  edited.
- **FR-015**: The Library MUST offer a focus filter beside the technique chips: it lists exercises
  that fit the focus, fully fitting first, combines with search and technique, and also works when
  the Library is opened to add to a set.
- **FR-016**: Everything added MUST work offline once the app has loaded, and MUST NOT change what is
  stored about sessions already done (history, progress, ratings).

### Key Entities

- **Focus**: One of eight named areas of emphasis. Not stored on exercises: it is worked out from an
  exercise's body areas, technique and tags.
- **Plan (kept)**: Gains a focus (Full body when absent). Identified by session type, length and focus.
- **Starter set**: A ready-made, read-only set definition shipped with the app: name, description,
  focus, warm-up, main and cool-down exercises with versions and amounts.
- **Set (saved)**: Unchanged. A copied starter set is an ordinary saved set.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For each of the seven focuses, across at least 200 plans of every non-Cardio session
  type for a default profile and for a profile with a kettlebell, every main exercise fits the focus
  in 100% of plans that do not show the "few exercises fit" note. In Strength keeper and Weekend
  longer plans, at least 60% of main exercises fit fully (the other session types allow only a few
  fully fitting exercises per focus, so partly fitting ones fill the rest).
- **SC-002**: Plans with Full body are identical to the plans made before this feature in 100% of
  cases tested (the same people, days and settings).
- **SC-003**: A plan with a focus appears as quickly as one without (no noticeable wait after the
  person taps Plan), and asking for a focus costs the person one extra tap.
- **SC-004**: All eight starter sets can be added and played from start to finish, each takes 12 to
  18 minutes, and every one of them except Kettlebell basics is usable with only a mat, a chair and a
  wall.
- **SC-005**: A plan kept before this feature is still on Today after the feature ships, plays
  normally, and is shown as Full body.
- **SC-006**: In the Library, each focus lists at least six exercises, with the fully fitting ones
  first.
- **SC-007**: The owner tries each focus on a planned session and each starter set once, and
  approves them or sends back a list of changes before merge.

## Assumptions

- Focuses are fixed in the app; the person cannot create their own.
- The person's existing "Areas to work on" setting in the Profile stays as it is and still nudges
  plans; a chosen focus takes precedence for the main part.
- A chosen focus is not remembered between visits to Today; each visit starts at Full body. A plan
  keeps its focus because the plan itself is kept.
- Starter sets are curated by hand, so they do not vary by day, and they ignore the person's
  equipment and sore areas except for the labels in FR-013. Plans are the adaptive option.
- The Schedule's planned home sessions are unchanged by this feature; they open as Full body.
- Session records, Progress and sounds treat a plan with a focus like any plan of its session type.
- Library size and content are as after the strength batch (87 exercises); no exercises are added
  here. Band and step equipment are out of scope, and so is any change to Cardio.
- The owner reviews the starter sets (which exercises, in what order) before merge, as for earlier
  content batches.
