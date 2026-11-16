# Feature Specification: Add Your Own Exercises

**Feature Branch**: `008-custom-exercises`

**Created**: 2026-11-15

**Status**: Draft

**Input**: User description: "Do we have a feature to add exercise to the library?" Decisions: every
invited person sees and can use an added exercise; only the person who added it can edit or delete
it; an added exercise has no animated figure but may carry one photo from the phone, shrunk on the
device and stored with the exercise (no paid storage); added exercises reach the Library and detail
page, saved sets and the player, the planner, and can be edited and deleted.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add an exercise and use it (Priority: P1)

A person does an exercise the library doesn't have (say, a physio's "towel calf stretch"). In the
Library they tap **Add exercise**, fill in a short form, and optionally take or pick a photo. The
form tells them the photo will be seen by everyone they share FitMe with. After saving, the
exercise shows in the Library for every invited person, marked **Added by <first name>**. It opens
a detail page like a built-in exercise (photo instead of the figure), can be added to a saved set,
and plays in the player with its dose, timer, steps, cues and breathing.

**Why this priority**: This is the feature: without adding and using, nothing else matters.

**Independent Test**: As person A, add an exercise with a photo; as person B on another device,
find it in the Library with the Added filter, open it, add it to a set, and play the set.

**Acceptance Scenarios**:

1. **Given** the Library, **When** a person taps Add exercise, fills in the required fields and
   saves, **Then** the exercise appears in the Library for every invited person, marked Added by
   their first name.
2. **Given** the form, **When** a required field is missing or the dose target is outside the
   recommended range, **Then** saving is blocked and the problem is shown next to the field.
3. **Given** the form, **When** the person picks a photo, **Then** a preview shows, the note "Everyone
   you share FitMe with will see this photo" is visible, and the saved photo carries no location or
   camera details.
4. **Given** the Library, **When** a person turns on the **Added** filter, **Then** only added
   exercises show; search also matches added exercises by name, technique and body area.
5. **Given** an added exercise, **When** a person opens it, **Then** the detail page shows the photo
   (or a plain placeholder when there is none), dose, recommended range, pace, steps, cues,
   breathing, body areas, equipment and level, and offers Add to set and the Favourite / Not for me
   marks.
6. **Given** a set containing an added exercise, **When** the person starts it, **Then** the player
   runs it with its dose and timing like any other exercise.

---

### User Story 2 - Edit or delete my own added exercises (Priority: P2)

The person who added an exercise sees **Edit** and **Delete** on its page; nobody else does. Editing
opens the same form, filled in, and changes show for everyone. Deleting asks for confirmation and
removes it for everyone.

**Why this priority**: Mistakes and changes of mind happen, but the feature is usable without it.

**Independent Test**: As A, change the name and photo of an exercise A added; as B, see the change
and see no Edit or Delete. As A, delete it; B's set that used it shows it as no longer available
and the player skips it.

**Acceptance Scenarios**:

1. **Given** an exercise the person added, **When** they open it, **Then** Edit and Delete show;
   **given** one someone else added, **Then** they don't.
2. **Given** the edit form, **When** the person changes fields and saves, **Then** only those
   changes are applied and everyone sees them; the photo can be replaced or removed.
3. **Given** Delete, **When** the person confirms, **Then** the exercise disappears from the Library
   for everyone.
4. **Given** a saved set that contains a deleted exercise, **When** it is opened or played,
   **Then** the item shows as "No longer available" with Remove, and the player skips it.
   **Given** a kept plan that contains one, **Then** it is replaced like any exercise that no
   longer fits, with the note "is no longer in the library".
5. **Given** session history that includes a deleted exercise, **When** Progress is opened,
   **Then** it loads and names the item "Deleted exercise".
6. **Given** someone who did not add an exercise, **When** they try to change or delete it by any
   means, **Then** the change is refused.

---

### User Story 3 - The planner can pick added exercises (Priority: P3)

Planned sessions consider added exercises alongside built-in ones, using the same rules: areas to
avoid or go easy on, the routine's intensity and parts, equipment and position, and the person's
Favourite / Not for me marks and phase preferences.

**Why this priority**: Adds value once people have added several exercises; hand-built sets cover
the need until then.

**Independent Test**: Add a gentle mobility exercise for the hips; plan several Calm mornings with
hips as a focus and see it chosen at least once; mark it Not for me and see it never chosen.

**Acceptance Scenarios**:

1. **Given** an added exercise that fits a routine, **When** plans are made, **Then** it can be
   chosen, with a reason like built-in exercises.
2. **Given** an added exercise that strains an area the person avoids, **When** plans are made,
   **Then** it is never chosen.
3. **Given** a plan the person has already seen, **When** someone adds, edits or deletes an
   exercise, **Then** that kept plan's choice of exercises does not change (a deleted one is
   replaced, as in US2).

---

### Edge Cases

- Offline: a person can add or edit an exercise offline; it shows for others once they reconnect.
  The form checks everything the shared rules check, so a queued save is not refused later.
- A large photo is shrunk until it fits; if it still can't fit, the person is told and can save
  without it.
- Two people add exercises with the same name: both are kept; "Added by" tells them apart.
- An added exercise is edited while someone is playing it: the player keeps what it started with.
- A person removed from the invite list keeps no access; exercises they added stay in the library
  and no one can edit them (the owner can remove them from the console).
- Editing does not change doses already saved in sets or kept plans.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Library MUST offer Add exercise, opening a form with: name (required, 1–60
  characters); technique (required); photo (optional); body areas worked (at least one) and
  strained (optional); equipment (default none); position, level and intensity (required); parts
  (warm-up, main, cool-down; at least one); tags (breathing, balance, bone loading; optional); dose
  as repetitions or time, with target, recommended range (target inside it), sets for repetitions,
  and per side; seconds per repetition (default 4); steps (1–10, required); cues (up to 5); and a
  breathing line (optional).
- **FR-002**: The form MUST validate on the device with the same limits the shared rules enforce,
  showing each problem next to its field.
- **FR-003**: A picked photo MUST be shrunk on the device to a small image (longest side at most
  640 px, at most 200 KB), with location and camera details removed, and the form MUST state that
  everyone invited will see it.
- **FR-004**: An added exercise MUST be readable by every invited person and by no one else, and MUST
  record who added it and their first name.
- **FR-005**: Only the person who added an exercise MUST be able to change or delete it; edits MUST
  update only the fields that changed.
- **FR-006**: Added exercises MUST appear in Library search and lists with "Added by <first name>",
  and an **Added** filter MUST show only them.
- **FR-007**: Wherever a built-in exercise shows its figure (detail, player, plan, set), an added
  exercise MUST show its photo, or a plain placeholder with its technique when it has none.
- **FR-008**: Added exercises MUST work with marks, phase preferences, Add to set, sets, the player
  and Progress the same way built-in exercises do; pace follows the same defaults.
- **FR-009**: Deleting MUST ask for confirmation. Sets that refer to a deleted exercise MUST show
  it as no longer available and skip it in the player; kept plans MUST replace it as they do any
  item that no longer fits; Progress MUST name it "Deleted exercise".
- **FR-010**: The planner MUST consider added exercises with the same filters and scoring as
  built-in ones, and MUST wait until the added exercises have loaded before making a plan.
- **FR-011**: Added exercises have a single version (no easier or harder version) in this feature.

### Key Entities

- **Added exercise**: name, technique, body areas worked and strained, equipment, position, level,
  intensity, parts, tags, one version (dose, steps, cues, breathing, seconds per repetition),
  optional photo, who added it (account and first name), when added and changed. Shared with every
  invited person; changeable only by the person who added it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A person can add an exercise with a photo in under 3 minutes on a phone.
- **SC-002**: An exercise added by one person appears in another invited person's Library within a
  few seconds when both are online.
- **SC-003**: Every attempt by a non-creator or an uninvited person to read, change or delete an
  added exercise in a way FR-004/FR-005 forbid is refused (automated rules tests, 100%).
- **SC-004**: A saved photo is at most 200 KB and contains no location data (automated test).
- **SC-005**: Across 50 generated plans, an added exercise marked Not for me or straining an avoided
  area is never chosen (automated test).

## Assumptions

- "Everyone invited" is the existing invite list; there is no per-exercise sharing choice.
- The first name comes from the person's Google account; if missing, "a FitMe member" is shown.
- No moderation or reporting: the invite list is a small, trusted group.
- Drawing an animated figure, and easier/harder versions, are out of scope; they can follow.
- Filling in the form automatically from a name and photo ("Draft with AI") is a planned follow-up
  feature (009). It needs a server function, the paid plan and a constitution change, so it is
  kept out of this feature; this form should not need to change for it.
- Built-in exercises are unchanged and still added by developers in batches.
