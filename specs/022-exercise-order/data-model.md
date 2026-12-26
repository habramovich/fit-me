# Data model: A better order of exercises

Nothing stored changes. All of this is worked out when needed.

| Name | Shape | Notes |
|---|---|---|
| Station | `'standing' \| 'wall' \| 'chair' \| 'mat'` | From an exercise version; see [contracts/ordering.md](contracts/ordering.md) |
| Block | `'cardio'` or a Station | What an exercise is grouped by. In the main part cardio is a block of its own; its station is still standing |
| Offered parts | `Phase[]` | All three; without `cooldown` for cardio |
| Picked parts | `Phase[] \| undefined` | `profile.phasePrefs[id]` limited to the offered parts; undefined when empty |

## Existing data

| Data | Effect |
|---|---|
| `users/{uid}/plans` items | The array order is the order of the session. Plans made before keep theirs until remade or reshuffled |
| `profile.phasePrefs` | `cooldown` on a cardio exercise is ignored. It is dropped when the person next changes that exercise's picks |
| Saved sets | Only an accepted suggestion changes a set, and only that item |
