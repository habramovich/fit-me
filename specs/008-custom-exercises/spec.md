# Feature Specification: Add Your Own Exercises

**Feature Branch**: `008-custom-exercises`

**Created**: 2026-11-15

**Status**: Draft

**Input**: User description: "Do we have a feature to add exercise to the library?" Decisions: every
invited person sees and can use an added exercise; only the person who added it can edit or delete
it; an added exercise has no animated figure but may carry one photo from the phone, shrunk on the
device and stored with the exercise (no paid storage); added exercises reach the Library and detail
page, saved sets and the player, the planner, and can be edited and deleted.

**Update 2026-12-20** (resumed after features 009–015): "In creating my own exercise I'd like to
be able to research or generate doodles as well." Decisions: research means both similar exercises
from the library shown while typing the name (open one, or start the form from it) and web and
video search links; figures are not generated in the app: the person can ask for a drawn figure,
and the developer (Claude Code) draws it later as a built-in exercise that takes the added one's
place.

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

### User Story 4 - Look it up while adding (Priority: P2)

While typing the name of a new exercise, the person sees up to three exercises already in the
library with a similar name. They can open one (maybe it's already there) or **Start from this**,
which fills the form from it so they only change what differs. Two links, **Search the web** and
**Search videos**, open a search for the name in a new browser tab, so they can check how the
exercise is done and write the steps and cues.

**Why this priority**: Avoids duplicates and makes a good entry quicker; adding works without it.

**Independent Test**: Type "calf" in a new exercise's name: built-in calf exercises are suggested;
Start from this fills the form with that exercise's details but not its name or picture; Search
videos opens a video search for the name in a new tab and the form keeps what was typed.

**Acceptance Scenarios**:

1. **Given** the add form, **When** the name has at least 3 letters and words in it match
   exercises in the library, **Then** up to three show under the name with their technique and
   Open and Start from this.
2. **Given** a suggestion, **When** the person taps Start from this, **Then** technique, body areas,
   equipment, position, level, intensity, parts, tags, dose, seconds per repetition, steps, cues
   and breathing are copied from its standard version; the name and photo stay as they are; if
   other fields were already filled in, the person confirms first.
3. **Given** a suggestion, **When** the person taps Open and has filled in more than the name,
   **Then** they confirm leaving the form first.
4. **Given** a name of at least 3 letters, **When** the person taps Search the web or Search videos,
   **Then** a search for "<name> exercise" (videos: "<name> exercise how to") opens in a new tab;
   the app itself sends nothing anywhere.
5. **Given** the edit form for an existing added exercise, **Then** no suggestions show, but the
   search links do.

---

### User Story 5 - Ask for a drawn figure (Priority: P3)

An added exercise has a photo or a plain card, not an animated figure. When adding or editing it,
the person can tick **Ask for a drawn figure**. The developer lists the requests, draws a figure
(Classic and Doodle styles come from the same drawing) and adds the exercise as a built-in in a
batch, naming the added exercise it replaces. From then on everyone sees the built-in, with its
animated figure and "Suggested by <first name>", in place of the added one, and nothing that used
the added one breaks.

**Why this priority**: The figure is the app's best way to show a movement, but a photo covers the
need until a batch is drawn.

**Independent Test**: Add an exercise with Ask for a drawn figure, put it in a set, mark it
Favourite and finish it once. Add a built-in that replaces it. The Library shows only the built-in,
with its figure and "Suggested by"; the set plays the built-in; the Favourite mark and the history
still apply.

**Acceptance Scenarios**:

1. **Given** the form, **When** the person ticks Ask for a drawn figure and saves, **Then** the
   exercise's page says "A drawn figure has been asked for".
2. **Given** requests exist, **When** the developer runs the listing script, **Then** each requested
   exercise that no built-in replaces yet is written out with all its fields and its photo, ready
   to draw from.
3. **Given** a built-in that replaces an added exercise, **When** anyone opens the Library, **Then**
   only the built-in shows, with "Suggested by <first name>"; opening the old link shows the
   built-in.
4. **Given** sets, kept plans, marks, phase preferences and session history that refer to the
   replaced exercise, **When** they are used, **Then** they behave as if they referred to the
   built-in (the set plays it, the mark applies, it counts as done before).
5. **Given** a replaced added exercise, **When** its document is deleted, **Then** nothing shows as
   "No longer available".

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
- A replaced added exercise no longer shows anywhere in the app (its old link opens the built-in),
  so it can't be edited; changes go to the built-in through the developer, and the owner can
  delete the old document from the console.
- The search links need a connection; offline they open nothing useful, which is acceptable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Library MUST offer Add exercise, opening a form with: name (required, 1–60
  characters); technique (required); photo (optional); body areas worked (at least one) and
  strained (optional); equipment (default none); position, level and intensity (required); parts
  (warm-up, main, cool-down; at least one); tags (breathing, balance, bone loading; optional); dose
  as repetitions or time, with target, recommended range (target inside it), sets for repetitions,
  and per side; seconds per repetition (default 4); steps (1–10, required); cues (up to 5); and a
  breathing line (optional); and Ask for a drawn figure (optional, off by default).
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
  exercise MUST show its photo, or a plain placeholder with its technique when it has none. The
  key poses strip and its Show poses button MUST not show for an exercise without a figure.
- **FR-008**: Added exercises MUST work with marks, phase preferences, Add to set, sets, the player
  (ready view, rating question), Progress, focuses (Library focus filter and focus plans) and Try
  something new the same way built-in exercises do; pace follows the same defaults.
- **FR-009**: Deleting MUST ask for confirmation. Sets that refer to a deleted exercise MUST show
  it as no longer available and skip it in the player; kept plans MUST replace it as they do any
  item that no longer fits; Progress MUST name it "Deleted exercise".
- **FR-010**: The planner MUST consider added exercises with the same filters and scoring as
  built-in ones, and MUST wait until the added exercises have loaded before making a plan.
- **FR-011**: Added exercises have a single version (no easier or harder version) in this feature;
  where a plan would give an easier version, an added exercise keeps its only one.
- **FR-012**: While a new exercise's name has at least 3 letters, the form MUST suggest up to three
  library exercises with a similar name, each with Open and Start from this (US4).
- **FR-013**: Start from this MUST copy every field except name and photo from the suggestion's
  standard version, asking first when other fields have been filled in; Open MUST ask first when
  more than the name has been filled in.
- **FR-014**: The form MUST offer Search the web and Search videos links for the name, opening in a
  new tab; the app MUST not send the name anywhere itself.
- **FR-015**: The person who adds an exercise MUST be able to ask for a drawn figure, and the
  exercise page MUST say when one has been asked for. The developer MUST have a script that lists
  requested exercises not yet replaced, with all their fields and photos.
- **FR-016**: A built-in exercise MAY name added exercises it replaces. A replaced added exercise
  MUST not show in the Library, its id MUST resolve to the built-in everywhere (sets, kept plans,
  the player, marks, phase preferences, history and the rating question), and the built-in MUST show
  "Suggested by <first name>".

### Key Entities

- **Added exercise**: name, technique, body areas worked and strained, equipment, position, level,
  intensity, parts, tags, one version (dose, steps, cues, breathing, seconds per repetition),
  optional photo, whether a drawn figure is asked for, who added it (account and first name), when
  added and changed. Shared with every invited person; changeable only by the person who added it.
- **Replacement**: a built-in exercise's list of the added exercises it replaces, and the first name
  of the person who suggested it.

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
- **SC-006**: Typing the name of an exercise the library already has suggests it in the first three
  (automated test over every built-in name).
- **SC-007**: After a built-in replaces an added exercise, every set, plan, mark and history entry
  that used the added one resolves to the built-in (automated test).

## Assumptions

- "Everyone invited" is the existing invite list; there is no per-exercise sharing choice.
- The first name comes from the person's Google account; if missing, "a FitMe member" is shown.
- No moderation or reporting: the invite list is a small, trusted group.
- Drawing or generating a figure in the app, and easier/harder versions, are out of scope. Figures
  are drawn by the developer (Claude Code) with the existing figure tools and reviewed as a batch.
- The developer can read the requests: the listing script uses the owner's own credentials.
- Filling in the form automatically from a name and photo ("Draft with AI") is a possible later
  feature. It needs a server function, the paid plan and a constitution change, so it is kept out
  of this feature; this form should not need to change for it.
- Opening a web or video search is the person's own choice in their own browser, not data sharing
  by the app.
- Built-in exercises are unchanged and still added by developers in batches.
