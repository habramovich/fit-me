# Quickstart: checking the back batch

Run commands from PowerShell. Shapes and content: [data-model.md](data-model.md),
[contracts/figure-additions.md](contracts/figure-additions.md).

## Automated

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
```

Expected: all pass; the library test counts 129 exercises.

## Figures

```powershell
$env:FIGURES='open-book,prone-y-t-raises'; npm.cmd run render:figures
$env:STYLE='doodle'; npm.cmd run render:figures
```

Open `figure-renders/<id>.png` and `<id>-doodle.png` for all ten, every version. Check:

- Limbs keep their length, nothing goes below the mat, faces look the right way in Doodle.
- **Neck presses**: the head is in the same place in all four poses.
- **Forearm stretch**: fingers up and fingers down are easy to tell apart.
- **Shoulder pass-through**: the strap passes behind the hips in the third pose only.
- **Leg swings**: the foot stays clear of the wall.
- **Upper-back stretch over a chair**: the bend is at the top of the chair back.
- **Open book, the T raise, Thread the needle**: the hardest to read. Raise them at review if unclear.
- Render one older strap and one older kettlebell exercise too: they look as before.

## In the browser

Start `npm.cmd run emulators` and `npm.cmd run dev`. Check at 360 × 640 and at tablet width.

| Step | Expected |
|---|---|
| Library, Back focus | Seven of the ten are offered |
| Library, search "strap" | Shoulder pass-through is listed with the other strap exercises |
| Neck presses → Try it | The hand moves quickly, then stays for most of each step; the head is still |
| Shoulder pass-through → Try it | The strap goes over and behind with no flicker overhead |
| Any of the ten, first time in the player | How to opens with the Take care note first |
| Profile: Chair and Wall. Several Desk breaks | The four chair, wall and no-gear exercises turn up over time |
| Profile: untick Mat | Kneeling hip stretch with a reach is offered standing; the other mat exercises are not planned |

## Review by the owner

Before merge: every figure in both styles and every Take care note. Use a preview
(`npx firebase hosting:channel:deploy batch-12 --expires 7d --project fit-me-today`, then `#/review`), or the
rendered images if the owner skips the preview.
