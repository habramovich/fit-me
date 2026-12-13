# Implementation Plan: Focus sets

**Branch**: `013-focus-sets` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/013-focus-sets/spec.md`

## Summary

Three slices on the existing planner, sets and Library:

- **US1**: a pure `focusFit` rule (derived from body areas, technique and tags; nothing is tagged
  by hand), a focus input to `makePlan` / `swapItem` / `repairPlan`, and a focus in the kept plan's
  identity. Today gets a Focus choice. Full body leaves every existing seed, score and plan unchanged.
- **US2**: eight hand-curated starter sets in a static module, a Starter sets screen, and an "Add to
  my sets" action that uses the existing `create` from the sets provider.
- **US3**: a focus chip row in the Library.

No new collection, no dependency. One additive field on kept plans, with a matching rules change
and rules tests.

## Technical Context

**Language/Version**: TypeScript 7 (strict), React 19

**Primary Dependencies**: none new (Vite 8, Firebase 13)

**Storage**: `users/{uid}/plans/{id}` gains an optional `focus` string; the id becomes
`{routine}-{minutes}-{focus}` for a focus other than Full body (unchanged for Full body, so every
plan kept before keeps its id). Saved sets are unchanged; a copied starter set is an ordinary set
with `source: 'starter:<id>'`. Plans' `schemaVersion` stays 1 (additive).

**Testing**: Vitest + React Testing Library; `firestore.rules` tests (needs Java 21); a
calendar-sweep test for the planner (focus tests must not depend on the day: see the lesson from
012)

**Target Platform**: mobile and tablet browsers (PWA)

**Project Type**: single-page web app

**Performance Goals**: planning with a focus costs the same as planning without (one extra
filter); the Starter sets screen renders eight small cards

**Constraints**: works offline; Full body identical to today (SC-002); never changes a plan the
person has seen

**Scale/Scope**: 8 focuses, 8 starter sets; files touched: about 8 (planner, plans repo, router,
usePlan, Today, PlanView, PlanPlayer, Library, Shell) plus 4 new modules and 1 new screen

## Constitution Check

| Principle | Status | Notes |
|---|---|---|
| I. Spec Before Code | Pass | spec.md and checklist; owner's answers are in the spec's Input. |
| II. Smallest Useful Slice | Pass | US1 ships alone; US2 (starter sets) and US3 (Library filter) are independent of each other and of US1 except for the shared `focus.ts`. |
| III. Simplicity / YAGNI | Pass | No dependency; focus is derived, not stored on exercises; starter sets are static data, not a Firestore collection; no new context or provider. |
| IV. Test What Matters | Pass | `focusFit`, the planner rules, plan identity, route parsing, starter-set validity and the rules change are unit-tested; component tests for the Focus choice, Starter sets and Library chips. |
| V. Private & Synced | Pass | Data stays in the person's own plan documents; the new field is validated in `firestore.rules`; no other person's data is touched. |

Re-checked after design: still passes; nothing for Complexity Tracking.

## Design

See [research.md](research.md) for the reasoning, [data-model.md](data-model.md) for shapes and
[contracts/ui-and-storage.md](contracts/ui-and-storage.md) for the route, query and rules.

**Focus rule** (`src/exercises/focus.ts`, new, pure)
- `Focus`, `FOCUS_ORDER`, `FOCUS_LABEL` (and a short lower-case form for sentences),
  `focusFit(e, focus): 0 | 1 | 2`, `fitsFocus`, and `byFocus(list, focus)` (fully fitting first).
- AGENTS.md records the dependency: `worksAreas` lists the primary area first.

**Planner** (`src/planner/plan.ts`)
- `PlanInput.focus?: Focus`. The effective focus is Full body for Cardio.
- Context gains `focusFallback`: true when fewer than three main-capable candidates fit
  (`FOCUS_MIN = 3`).
- Main part: when the focus is not Full body and there is no fallback, candidates with fit 0 are
  skipped (`bestFor`, `bestAlternative`, and the "move an item to main" step). Score gets +3 for
  fit 2 and +0.5 for fit 1; in warm-up and cool-down +1.5 for fit ≥ 1. The reason reads
  "Today's focus: core" and outranks the other reasons.
- Seed: `|focus` is appended only when the focus is not Full body, so Full body is byte-identical.
- Fallback: no filter, bonus kept, and a note: "Few core exercises fit your equipment and
  settings, so some others are mixed in."

**Kept plans** (`src/data/repo/plans.ts`, `src/planner/usePlan.ts`, `firestore.rules`)
- `planId(routine, minutes, focus = 'full')`; `KeptPlan.focus`, read as Full body when absent;
  written on save. `useKeptPlan(routine, minutes, focus, profile, history)`.
- Swap keeps notes about classes and the focus note.
- Rules: `request.resource.data.get('focus', 'full') in [the 8 values]`.

**Routing** (`src/app/router.ts`): `PlanParams.focus?`; query `f=<focus>`, omitted for Full body;
unknown values parse as Full body. New route `starters` (`#/starters`).

**Today** (`src/screens/Today.tsx`): a Focus chip group between session type and time (hidden for
Cardio); the choice survives switching session type and resets on the next visit; the CTA reads
"Plan my 20-minute strength keeper for core"; the kept-plan card shows the focus and links with it.
A "Starter sets" link next to "Build a set from scratch".

**Plan screen** (`src/screens/PlanView.tsx`, `src/player/PlanPlayer.tsx`): pass the focus; show it in
the header; default set name `Strength keeper · Core, 13 Dec`.

**Starter sets** (`src/sets/starters.ts`, `src/screens/Starters.tsx`, `Shell.tsx`)
- Static `StarterSet { id, name, blurb, focus, needs, items }`; items are real `SetItem`s.
- Screen: card per set with minutes (`setMinutes`), the exercises by part, "Needs: kettlebell" when
  the profile lacks one, and "Includes exercises that load your wrists" when they load an area set
  to Avoid. Add to my sets → `create(name, items, 'starter:<id>')`, then open the set.

**Library** (`src/screens/Library.tsx`): a second chip group "Focus" (Any + the seven focuses),
combined with search and technique; fully fitting first.

**Docs**: `AGENTS.md` (layout lines for `focus.ts` and `starters.ts`; lesson: day-seeded results
need a pinned date in tests).

## Project Structure

### Documentation (this feature)

```text
specs/013-focus-sets/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-and-storage.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── exercises/
│   ├── focus.ts                 # new: Focus, focusFit, byFocus (+ focus.test.ts)
├── planner/
│   ├── plan.ts                  # focus in context, score, filter, seed, note
│   ├── usePlan.ts               # focus in the kept plan's identity
│   └── plan.test.ts
├── data/repo/plans.ts           # planId, KeptPlan.focus
├── app/
│   ├── router.ts                # PlanParams.focus, starters route
│   └── Shell.tsx                # starters screen, focus through to PlanView and PlanPlayer
├── sets/
│   ├── starters.ts              # new: eight starter sets (+ starters.test.ts)
├── screens/
│   ├── Today.tsx                # Focus chips, kept-plan card, Starter sets link
│   ├── PlanView.tsx             # focus in header and set name
│   ├── Starters.tsx             # new
│   └── Library.tsx              # focus chips
└── player/PlanPlayer.tsx        # focus
firestore.rules                  # plans: focus validated
tests/rules/firestore.rules.test.ts
AGENTS.md
```

**Structure Decision**: the existing single Vite project; one new screen and two new pure modules.

## Complexity Tracking

No violations.
