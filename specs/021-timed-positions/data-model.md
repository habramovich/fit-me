# Data model: Do a repetition exercise by time

## Set item (`users/{uid}/sets/{id}`, in `items`)

| Field | Type | Rule |
|---|---|---|
| `dose` | dose | unchanged; keeps the repetitions while the item is timed |
| `timed` | `{ first: number, second: number }`, optional | seconds in each position, 10–300 in steps of 5; absent means Repetitions |

Switching back removes the field. It is never written as `undefined`, which the database refuses.
Set `schemaVersion` stays 1. The security rules don't look inside items, so they don't change.

## A version qualifies when

| Condition | Leaves out |
|---|---|
| its dose is in repetitions, without a note on the count | timed exercises; "each direction", "rounds" |
| its figure has exactly two key poses and no ring | circles; movements with three or more positions |
| its pace is Slow and controlled | flowing and swinging movements |

## Time dose

| Field | Type | Meaning |
|---|---|---|
| `switchAt` | number, optional | seconds in the first position; the second takes the rest of `seconds` |

**Amount of a timed item** (worked out, not stored): `seconds` = first + second, `switchAt` = first,
`perSide` from the item's own dose. When the version doesn't qualify or `timed` isn't two numbers, the
amount is the item's `dose`.

## Position while playing (worked out)

| When | Position |
|---|---|
| no `switchAt` | none |
| ready view, 3-2-1, and while more than `seconds − switchAt` seconds are left | first |
| from the tick where `seconds − switchAt` seconds are left, and during the change of side | second |

The second side starts in the first position again. Example with 30 and 45: the clock starts at 1:15
and the switch comes at 0:45.

## Session record

Unchanged: the exercise, version, outcome and rating.
