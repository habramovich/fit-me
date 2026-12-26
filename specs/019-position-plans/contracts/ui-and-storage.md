# Contract: links, screens and storage

## Links

| Link | Meaning |
|---|---|
| `#/plan?r=<routine>&m=<minutes>[&f=<focus>]` | unchanged; any position |
| `#/plan?…&p=<position>` | a plan in a position: `standing`, `chair` or `mat` |
| `#/player?routine=plan&…&p=<position>` | plays that kept plan |

An unknown or missing `p`, or `p=any`, means Any position and is never written back. A position the
session type doesn't list (for example Cardio with `chair`) is planned as Any position.

## Today

After Focus and before "How much time do you have?":

```text
Position                     (group, aria-label "Position")
[Any position] [Standing only] [Chair only] [Mat only]
```

- Shown for every session type, with the offered positions only.
- Main button: "Plan my 20-minute strength keeper for core, standing only"; without a focus, "Plan my
  20-minute strength keeper, standing only"; unchanged for Any position.
- Planned-session card: "Strength keeper · Core · Standing only · 20 min".

## Plan screen

| Where | Text with a position |
|---|---|
| Title | "Strength keeper · Core · Standing only" |
| Shorter plan | "Shorter than 45 minutes: that’s all the library has for this routine, mat only." |
| No plan | "There aren’t enough exercises for a calm morning, chair only, with your equipment and settings." |
| No plan, button | "Plan it in any position" (same session type, length and focus) |
| Suggested set name | "Strength keeper · Core · Standing only, 26 Dec"; without the date when longer than 60 characters |

Without a position, all texts stay as they are.

## Storage rules

The `plans` block in `firestore.rules` gains:

```text
&& request.resource.data.get('position', 'any') in ['any', 'standing', 'chair', 'mat']
```

New rules tests: each known position is accepted; a plan without the field is accepted; an unknown
name, a number and `null` are refused.
