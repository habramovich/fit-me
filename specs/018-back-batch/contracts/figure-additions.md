# Contract: fingertips, hold share and a strap behind the body

For whoever writes exercise content, now and in later batches. All three are optional; a figure without them
draws as before. Blocks, straps and gear lines are in
[017's contract](../../017-yoga-batch/contracts/yoga-content.md), Take care notes in
[016's](../../016-kettlebell-cautions/contracts/take-care.md).

## Fingertips

```ts
N: withLimbs(arm, { fi: [32, 42] }) // hand pointing up from the wrist
```

- Use only when the direction of the hand is the point of the exercise.
- About 10 units from the wrist. Set it in every key pose of the figure, for that side, or in none.

## Hold share

```ts
{ view: 'front', holdShare: 0.7, keyframes: [ … ] }
```

- For repetitions that stay in each pose: presses, short holds. 0 to 0.8; the default is 0.25.
- Slow pace only. Holds, flowing and brisk moves ignore it, so don't set it there.
- With 0.6 or more, a repeated side-view figure may leave out `breath` if a pose lasts longer than a breath.

## Strap in front and behind

```ts
props: { strap: { hands: 'both', at: ['front', 'front', 'back', 'front'] } }
```

- One entry per key pose. Not together with `foot`.
- The strap is behind the body while moving to, holding or leaving a `'back'` pose. So the poses on either side
  of it must have the strap clear of the body, such as overhead.

## Gear is drawn

From batch 12, a version that needs a chair draws `props.chair` or `props.seat`, and one that needs a wall
draws `props.wall`. The library test checks this, as it already does for blocks and the strap.
