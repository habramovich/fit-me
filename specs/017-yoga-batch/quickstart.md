# Quickstart: checking the yoga batches

Run commands from PowerShell. Shapes and content: [data-model.md](data-model.md),
[contracts/yoga-content.md](contracts/yoga-content.md).

## Automated

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Expected: all pass; the library test counts 109 exercises after batch 10 and 119 after batch 11.

## Figures

```powershell
$env:FIGURES='chair-pose,half-moon'; npm.cmd run render:figures
$env:STYLE='doodle'; npm.cmd run render:figures
```

Open `figure-renders/<id>.png` and `<id>-doodle.png` for every new exercise, all versions. Check:

- The block or strap is recognisable, and the supported hand, hip, knee or back rests on it.
- Limbs keep their length, nothing goes below the mat, the head isn't hidden.
- Arrows match the move into the pose; faces look the right way in Doodle.

## In the browser

Start `npm.cmd run emulators` and `npm.cmd run dev`. Check at 360 × 640 and at tablet width.

| Step | Expected |
|---|---|
| Library, search "blocks", then "strap" | Every exercise with a version that needs that gear |
| Half moon → Try it | The figure settles into the pose; the block stays put |
| Half sun salutation → Try it | Four moves in order, breath in and out shown for each |
| Profile: tick Yoga blocks. Forward fold page | "With blocks:" after the steps; gone on Easier and Harder |
| Play Forward fold, open How to | Take care, then "With blocks:", then the range; controls don't move |
| Profile: untick Yoga blocks | The line is gone in both places |
| Profile: tick Yoga strap. Hamstring stretch | "With a strap:" in both places |
| Calm morning with Body-scan relaxation in it | It comes last |

## Review by the owner

For each batch, before merge: every figure in both styles, every Take care note and gear line. Use a preview
(`npx firebase hosting:channel:deploy batch-10 --expires 7d --project fit-me-today`, then `#/review`), or
the rendered images if the owner skips the preview.
