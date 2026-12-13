# Contract: routes, screens and storage

## Routes (hash router)

| Route | Meaning |
|---|---|
| `#/plan?r=<routine>&m=<minutes>` | unchanged; Full body |
| `#/plan?r=<routine>&m=<minutes>&f=<focus>` | a plan with a focus; `f` ∈ `legs core back shoulders arms balance mobility` |
| `#/player?routine=plan&r=…&m=…&f=…` | plays that kept plan |
| `#/starters` | **new** Starter sets screen |

Parsing: an unknown or missing `f` means Full body; `f=full` is accepted and treated as Full body
(and not written back). `href` never writes `f` for Full body or for Cardio.

## Screens

**Today**: after "What kind of session?" and before "How much time?":

```text
Focus                        (group, aria-label "Focus")
[Full body] [Legs & glutes] [Core] [Back] [Neck & shoulders] [Chest & arms] [Balance] [Mobility & stretching]
```

Hidden for Cardio. The primary button reads "Plan my 20-minute strength keeper for core" (no
"for …" for Full body). A "Starter sets" link sits next to "Build a set from scratch".
The planned-session card reads "Strength keeper · Core · 20 min".

**Plan screen**: header "Strength keeper · Core"; each main item's reason "Today's focus: core";
notes may include the fallback note.

**Starter sets**: a card per set with name, blurb, "N min", exercises grouped by Warm-up, Main and
Cool-down, an optional "Needs: kettlebell" line, an optional "Includes exercises that load your
wrists" line, and an **Add to my sets** button that creates the set and opens it.

**Library**: a second group `aria-label="Focus"` after the technique chips: Any, then the seven.

## Storage

`users/{uid}/plans/{id}` gains `focus`. `firestore.rules` plans block:

```text
&& request.resource.data.get('focus', 'full')
   in ['full','legs','core','back','shoulders','arms','balance','mobility']
```

Rules tests (new rows): a plan with a valid focus can be created and updated; an unknown focus is
refused; a plan without `focus` (as before) is still accepted.

`users/{uid}/sets/{id}`: no rule change (`source` is not validated).
