# Contract: blocks, strap and gear lines

For whoever writes exercise content, now and in later batches. Take care notes follow
[016's contract](../../016-kettlebell-cautions/contracts/take-care.md).

## Blocks and strap in a figure

```ts
props: { blocks: [{ x: 70, size: 'tall' }] }                          // under a hand
props: { blocks: [{ x: 150, size: 'low' }, { x: 150, y: 142, size: 'low' }] } // stacked
props: { strap: { hands: 'both', foot: 'N' } }                        // hands to foot
props: { strap: { hands: 'both' } }                                   // hand to hand
```

| Block size | Width × height | Top edge on the mat |
|---|---|---|
| `low` | 23 × 10 | y = 142 |
| `medium` | 23 × 15 | y = 137 |
| `tall` | 15 × 23 | y = 129 |

- Blocks don't move during a figure and are drawn behind the body. Place the supported wrist, knee, hip or
  back so it visibly rests on the top edge, allowing for the limb's thickness.
- A strap without `foot` needs `hands: 'both'`.
- A version that needs `block` draws at least one block; one that needs `strap` draws the strap. A version
  that needs neither draws neither. The library test checks this.

## The gear line

```ts
withGear: { gear: 'block', text: 'Rest your hands on the blocks. The floor comes closer, so …' }
```

- For a version that works without the gear. Never on a version that needs that gear.
- **What to do**, then **what changes**: what gets easier, or what the person will feel. One or two
  sentences, 20–180 characters. The label ("With blocks:", "With a strap:") is added; don't repeat it.
- It must be true for that version. If it isn't, leave it off that version.
- No safety wording: that belongs in Take care.

| Place | What |
|---|---|
| Exercise page | After the steps, before Take care, for the selected version |
| Player, How to | After Take care, before the range |
| Review page | Under each version's cues, always |

On the exercise page and in the player it shows only when the person's equipment includes the gear.

## Gear and versions

Missing gear must never lead a plan to a harder version (spec FR-006). The library test tries every
combination; [research R5](../research.md) has the rule of thumb.
