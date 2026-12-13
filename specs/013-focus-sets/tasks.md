---
description: "Tasks for focus sets (013)"
---

# Tasks: Focus sets

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/ui-and-storage.md](contracts/ui-and-storage.md),
[quickstart.md](quickstart.md)

**Tests**: Included. The constitution (IV) asks for unit tests alongside domain logic, plus a few
high-value component tests. Tests that depend on "today" pin the date or sweep many dates.

**Organization**: One phase per user story. US2 and US3 only need the shared `focus.ts` from
Phase 2 and are independent of US1 and of each other.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

No setup: no new dependency or config. The branch `013-focus-sets` exists.

## Phase 2: Foundational (the focus rule)

**Purpose**: the pure rule every story uses.

- [X] T001 Create `src/exercises/focus.ts`: `type Focus = 'full' | 'legs' | 'core' | 'back' | 'shoulders' | 'arms' | 'balance' | 'mobility'`; `FOCUS_ORDER` (that order); `FOCUS_LABEL` ("Full body", "Legs & glutes", "Core", "Back", "Neck & shoulders", "Chest & arms", "Balance", "Mobility & stretching"); `FOCUS_WORD` (lower case for sentences: "full body", "legs & glutes", "core", "back", "neck & shoulders", "chest & arms", "balance", "mobility & stretching"); `isFocus(x: unknown): x is Focus`; `focusFit(e: Exercise, focus: Focus): 0 | 1 | 2` exactly as in [data-model.md](data-model.md) (area focuses: 2 when `worksAreas[0]` is in the focus's areas, else 1 when a later one is, else 0; Balance: 2 with the `balance` tag else 0; Mobility & stretching: 2 for technique mobility or stretching, 1 for yoga at gentle intensity, else 0; Full body: always 2); `fitsFocus(e, focus)` (= fit ≥ 1); `byFocus<T extends Exercise>(list: readonly T[], focus: Focus): T[]` (keeps only fit ≥ 1, fully fitting first, stable inside each group).
- [X] T002 [P] Create `src/exercises/focus.test.ts`: known cases on the real library (push-up and chair-dip are fully Chest & arms; plank is fully Core and partly Neck & shoulders; glute-bridge is fully Legs & glutes; clamshells fully Legs & glutes; superman fully Back; prone-w-raises fully Back and partly Neck & shoulders; wall-angels fully Neck & shoulders; tree-pose fully Balance and partly Legs & glutes (hips first = fully Legs & glutes: assert what the rule gives and why); child's pose fully Back and partly Legs & glutes; hip-circles fully Legs & glutes and Mobility & stretching; cat-cow partly Mobility & stretching (gentle yoga); downward-dog (moderate yoga) not Mobility & stretching); Full body fits everything fully; `byFocus` puts fully fitting first and keeps the library order inside each group; every focus fully fits at least 5 exercises and fits (fully or partly) at least 6 (SC-006).

**Checkpoint**: `npm test` passes with the new module and tests.

---

## Phase 3: User Story 1 - Plan a session around a focus (P1) 🎯 MVP

**Goal**: A Focus choice on Today builds a plan whose main part fits the focus; plans are kept per
focus; Full body is unchanged.

**Independent Test**: Quickstart steps 1–5 and 8.

### Planner (pure, tested first)

- [X] T003 [US1] In `src/planner/plan.test.ts`, add failing tests in a new `describe('focus (013 US1)')` using `allExercises`: (a) for each focus except Full body, for the routines strength, weekend, desk and calm, for `DEFAULT_PROFILE` and for a profile with kettlebell, over 40 dates (use `today` strings from `2026-12-01` on, and several `generation`s), every `main` item has `focusFit ≥ 1` unless `notes` contains the focus fallback note, and, in Strength keeper and Weekend longer plans, at least 60% of main items fit fully (SC-001; the shares measured are in research R1); (b) every main item's `reason` starts with "Today's focus: "; (c) with `focus: 'full'`, with the field absent, and with `focus: 'legs'` on Cardio, `makePlan` returns the same result as before the feature (compare `makePlan(input())` with the same input plus `focus: 'full'`, and Cardio with and without a focus); (d) with wrists, shoulders and hips set to Avoid, no equipment, and Chest & arms, the plan still comes back (kind `plan`) and contains the fallback note; (e) `swapItem` on a main item of a focus plan returns an exercise that fits the focus, and `repairPlan` keeps the focus for replacements; (f) a different focus gives a different seed (plans for Core and Back on the same day differ).
- [X] T004 [US1] In `src/planner/plan.ts`: add `focus?: Focus` to `PlanInput` and an `effectiveFocus(input)` helper (Full body for Cardio or when absent); `FOCUS_MIN = 3`; in `context()` compute `focusFallback` (focus is not Full body and fewer than `FOCUS_MIN` candidates with `fitsPhase(c, 'main', routine, true)` have `focusFit ≥ 1`), and append `|<focus>` to the seed string only when the effective focus is not Full body; in `score()` add the focus bonus (main part: +4.5 for fit 2, +0.5 for fit 1; warm-up and cool-down: +1.5 for fit ≥ 1) with reason `Today's focus: ${FOCUS_WORD[focus]}` ranked above other reasons (weight 3.0); in `bestFor`, `bestAlternative` and the "move the weakest donor to main" step, skip candidates with fit 0 for the main part unless `focusFallback`; export `focusNote(focus)` ("Few <focus word> exercises fit your equipment and settings, so some others are mixed in.") and add it to `notes` in `makePlan` when `focusFallback`. Make T003 pass and keep every existing planner test green.

### Kept plans and routing

- [X] T005 [P] [US1] In `src/data/repo/plans.ts`: `planId(routine, minutes, focus: Focus = 'full')` returns `${routine}-${minutes}` for Full body else `${routine}-${minutes}-${focus}`; add `focus: Focus` to `KeptPlan`; `fromData` reads `isFocus(data.focus) ? data.focus : 'full'`; `savePlan` writes `focus: plan.focus`. Add a small test file `src/data/repo/plans.test.ts` for `planId` (Full body unchanged, other focuses suffixed).
- [X] T006 [P] [US1] In `src/app/router.ts`: add `focus?: Focus` to `PlanParams`; `parsePlan` reads `f` (valid non-Full-body focus, else undefined); `planQuery` writes `f` only for a focus other than Full body. Add cases to `src/app/router.test.ts`: round trip with a focus, Full body and unknown `f` give no focus, the player link keeps `f`, and `f=full` is dropped.
- [X] T007 [US1] In `src/planner/usePlan.ts`: `useKeptPlan(routine, minutes, focus, profile, history)`: use `planId(routine, minutes, focus)`; pass `focus` in the planner input and in the kept plan created by `fresh`; in `swap`, keep notes that are class notes or equal `focusNote(focus)`. Update the callers (`src/screens/PlanView.tsx`, `src/player/PlanPlayer.tsx`) and any test that calls it.
- [X] T008 [P] [US1] In `firestore.rules`, plans block: add `&& request.resource.data.get('focus', 'full') in ['full','legs','core','back','shoulders','arms','balance','mobility']`. In `tests/rules/firestore.rules.test.ts` add rows (next free numbers, in a new `describe('kept plans with a focus (013)')`): a plan with a valid focus can be created and updated by its owner; a plan with an unknown focus is refused; a plan without a `focus` field is still accepted.

### Screens

- [X] T009 [US1] In `src/screens/Today.tsx`: extend `pick` with `focus?: Focus`; `pickRoutine` keeps the chosen focus (`setPick((p) => ({ routine: id, focus: p.focus }))` and the other setters likewise); add a "Focus" `section` (`aria-labelledby`) with a `role="group" aria-label="Focus"` chip row of `FOCUS_ORDER` between "What kind of session?" and "How much time?", hidden when the session type is Cardio; the CTA reads `Plan my {minutes}-minute {routine} for {focus word}` for a focus other than Full body; build `plan` params with `focus` only when it is not Full body and not Cardio; on the kept-plan card show the focus (`Strength keeper · Core · 20 min`) and keep it in the Start and Review links. Add tests to `src/screens/Today.test.tsx`: the chips are shown, hidden for Cardio, Full body is selected first, choosing Core changes the button text and the link (`f=core`), switching to another session type keeps the choice, and the kept-plan card shows its focus.
- [X] T010 [US1] In `src/screens/PlanView.tsx` and `src/player/PlanPlayer.tsx`: pass `params.focus ?? 'full'` to `useKeptPlan`; show the focus in the header ("Strength keeper · Core"); the default name for Save as set is `${routine.name}${focus ? ' · ' + FOCUS_LABEL : ''}, ${day}`; the Start link and Reshuffle keep the focus (use `href({ name: 'plan'/'player', plan: params })`). Extend `src/screens/PlanView.test.tsx`: a plan with a focus shows it, its reasons start with "Today's focus", and the suggested set name includes it.

**Checkpoint**: Quickstart steps 1–5 and 8 in the browser.

---

## Phase 4: User Story 2 - Ready-made starter sets (P2)

**Goal**: Eight starter sets that can be added to the person's sets.

**Independent Test**: Quickstart step 6.

- [X] T011 [P] [US2] Create `src/sets/starters.ts` with `StarterSet` (see [data-model.md](data-model.md)) and `STARTER_SETS` (eight, in this order: legs, core, back, shoulders, arms, balance, mobility, kettlebell), built with a small helper `item(exerciseId, phase, version = 'standard', amount?)` that copies the dose from the exercise's version and optionally overrides reps, sets or seconds (always inside the range). Use the exercises in [research.md](research.md) R6 as the starting point; tune amounts (and swap an exercise if needed) until each set is 12–18 minutes by `setMinutes`; use the easier version of Push-up and Kettlebell swing. Export `getStarter(id)`, `needsKettlebell(s)`, and `avoidedAreas(s, profile): BodyArea[]` (areas in `profile.avoidAreas` loaded by any exercise in the set).
- [X] T012 [US2] Create `src/sets/starters.test.ts` enforcing every validity rule in [data-model.md](data-model.md): ids and versions exist; each item's phase is one of the exercise's own phases; every `dose` passes `inRange`; 12 ≤ `setMinutes` ≤ 18; each phase has at least one item; every main item has `focusFit ≥ 1` for the set's focus (Kettlebell basics: every main item needs a kettlebell); no duplicate exercise; equipment of every version within mat, chair, wall plus `needs`; exactly the eight ids; `avoidedAreas` returns the avoided areas loaded by the set (e.g. wrists for Chest & arms) and nothing for a default profile (depends on T011).
- [X] T013 [US2] Create `src/screens/Starters.tsx` (screen styles in the existing stylesheet conventions, reuse `.card`, `.set-card` where they fit): heading "Starter sets" and a short intro; a card per `STARTER_SETS` with name, blurb, `about N min` (`setMinutes`), exercises grouped under Warm-up, Main and Cool-down by exercise name, a "Needs: kettlebell" line when `needsKettlebell` and the profile lacks it (`profile.equipment`), an "Includes exercises that load your wrists" line (area labels from `BODY_AREA_LABEL`) when `avoidedAreas` is not empty, and an **Add to my sets** button that calls `create(name, items, 'starter:' + id)` from `useSets()` and `navigate({ name: 'set', id })`. Add a Back link to Today.
- [X] T014 [US2] Wire the route: add `{ name: 'starters' }` to `Route` in `src/app/router.ts` (`parseRoute` handles `starters` with the other plain names; `href` already falls through to `#/${name}`), render `<Starters profile={…} />` in `src/app/Shell.tsx`, and add a "Starter sets" `btn--link` next to "Build a set from scratch" in `src/screens/Today.tsx`. Add `src/screens/Starters.test.tsx`: eight cards with their minutes; Kettlebell basics says "Needs: kettlebell" for a default profile and not when the profile has one; the avoid-area line shows for wrists set to Avoid on Chest & arms; Add to my sets calls `create` with a `starter:<id>` source and the starter's items (a copy: editing the result does not change `STARTER_SETS`) and navigates to the new set; adding twice calls `create` twice. Add a router test for `#/starters` and a Today test for the link (depends on T011, T013).

**Checkpoint**: Quickstart step 6.

---

## Phase 5: User Story 3 - Library focus filter (P3)

**Goal**: A Focus chip row in the Library.

**Independent Test**: Quickstart step 7.

- [X] T015 [US3] In `src/screens/Library.tsx`: add `const [focus, setFocus] = useState<Focus>('full')` and a second `role="group" aria-label="Focus"` chip row (Any, then the seven focuses) after the technique chips; apply it after the existing search and technique filters with `byFocus`; when nothing matches show the existing empty message; keep "Clear search and filters" resetting the focus too. Add to `src/screens/Library.test.tsx`: choosing Back lists only back-fitting exercises with fully fitting ones first; focus and a technique chip combine; a focus with no match after search shows the empty message; the chips are present in add-to-set mode (`#/library?addTo=…`).

**Checkpoint**: Quickstart step 7.

---

## Phase 6: Polish & cross-cutting

- [X] T016 [P] Update `AGENTS.md`: Layout lines for `src/exercises/focus.ts` (focus rule, derived from body areas, primary area first) and `src/sets/starters.ts` (starter sets, validated by `starters.test.ts`), and a Lessons bullet: results seeded by the day (plans, suggestions) make tests flaky across dates; pin `Date` or sweep many days.
- [X] T017 Run from PowerShell: `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run format:check` (format only the files you changed: `npm.cmd run format -- <files>`), `npm.cmd run build`, and `npm.cmd run test:rules` with Java 21 on PATH (`$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot'; $env:Path = "$env:JAVA_HOME\bin;$env:Path"`). Fix everything; do not skip a failing test. Remove any scratch files.
- [X] T018 Walk through [quickstart.md](quickstart.md) section 2 in a real browser (headless Chrome over CDP with the emulators, as in 012; scratch script goes in the scratchpad, not the repo) at 390 × 844 and 820 × 1180. Record the real share of fully fitting main exercises per focus from T003, and screenshots of Today (Focus row), a focus plan and Starter sets.
- [ ] T019 Commit, push `013-focus-sets` and open a PR against `main`. In the description list: what changed, the SC-001 shares measured, the starter-set contents (for the owner's review), and that merging deploys to production.

---

## Dependencies & Execution Order

- Phase 2 (T001, T002) first: everything uses `focus.ts`.
- US1: T003 (tests) before T004 (planner); T005, T006, T008 are independent of each other and of
  T004; T007 needs T004, T005; T009 needs T006 and T007's signature (Today builds params only);
  T010 needs T007.
- US2: T011 → T012 and T013; T014 needs T013 and T006 (shares `router.ts`, so do it after T006).
- US3: T015 needs only T001.
- Polish needs everything.

### Parallel opportunities

- T002 with T001's tests once T001 exists; T005, T006, T008 together; T011 with T015; T016 any time.

## Implementation Strategy

1. Phase 2, then US1 (planner → plans and routing → screens): the MVP.
2. US2 and US3 next, in either order.
3. Polish, the browser check, then push and PR. The owner reviews the starter sets and tries each
   focus before merge.
