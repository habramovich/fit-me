import { FRONT_STANDING, limbs, mirrorArrow, withPose } from '../build'
import type { Arrow, Exercise, FigureSpec, Point, Pose } from '../types'

// Shoulder mobility with a strap. Front view: a wide grip, straight arms: from the thighs, up
// overhead, down behind the hips and back. In front and behind, the hands are in the same place; only
// the strap crossing behind the body tells them apart.
const { N, F } = FRONT_STANDING

/** Both arms from the figure's right arm, mirrored. */
const arms = ([ex, ey]: Point, [wx, wy]: Point): Pose =>
  withPose(FRONT_STANDING, {
    N: limbs([ex, ey], [wx, wy], N.kn, N.an, N.to),
    F: limbs([250 - ex, ey], [250 - wx, wy], F.kn, F.an, F.to),
  })

const low = arms([96, 72], [82, 92])
const high = arms([97, 29], [84, 8])
const lowNear = arms([99, 74], [90, 94])
const highNear = arms([101, 29], [92, 6])

const up: Arrow = { p: [68, 82], q: [70, 26], bend: -12 }
const down: Arrow = { p: up.q, q: up.p, bend: 12 }
const both = (a: Arrow): Arrow[] => [a, mirrorArrow(a)]

const overAndBack = (thighs: Pose, overhead: Pose): FigureSpec => ({
  view: 'front',
  props: { strap: { hands: 'both', at: ['front', 'front', 'back', 'front'] } },
  keyframes: [thighs, overhead, thighs, overhead],
  arrows: [both(up), both(down), both(up), both(down)],
  labels: [
    'Raise the strap overhead',
    'Take it down behind you',
    'Bring it back up overhead',
    'Lower it in front',
  ],
  breath: ['in', 'out', 'in', 'out'],
  alt: 'Standing, seen from the front, holding a strap wide with straight arms; the arms lift overhead, lower behind the hips, lift overhead again and come down in front.',
})

const figure = overAndBack(low, high)
const closer = overAndBack(lowNear, highNear)

const half: FigureSpec = {
  view: 'front',
  props: { strap: { hands: 'both' } },
  keyframes: [low, high],
  arrows: [both(up)],
  labels: ['Raise the strap overhead', 'Lower it in front'],
  breath: ['in', 'out'],
  alt: 'Standing, seen from the front, holding a strap wide with straight arms; the arms lift overhead and come back down in front.',
}

const steps = [
  'Stand tall and hold the strap in front of your thighs, hands much wider than your shoulders.',
  'Breathe in and raise it overhead with straight arms.',
  'Breathe out and take it on behind you, only as far as your shoulders move easily.',
  'Come back the same way. Keep your ribs down.',
]

export const shoulderPassThrough: Exercise = {
  id: 'shoulder-pass-through',
  name: 'Shoulder pass-through',
  technique: 'mobility',
  worksAreas: ['shoulders', 'chest', 'upperBack'],
  loadsAreas: ['shoulders'],
  equipment: ['strap'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Start with a wide grip. Widen it if your shoulders pinch, and never force your arms further back.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 10], sets: 1, perSide: false },
    steps,
    cues: ['Wide grip', 'Arms straight', 'Ribs down'],
    breathing: 'Breathe in as the strap rises, out as it lowers.',
    figure,
    secondsPerRep: 8,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: false },
    steps: [
      steps[0],
      'Breathe in and raise the strap overhead.',
      'Breathe out and bring it back down in front.',
    ],
    cues: ['Only to overhead', 'Wide grip', 'Ribs down'],
    breathing: 'Breathe in as the strap rises, out as it lowers.',
    figure: half,
    secondsPerRep: 5,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 10], sets: 1, perSide: false },
    steps: [
      'Stand tall and hold the strap in front of your thighs, hands a little closer than before.',
      steps[1],
      steps[2],
      steps[3],
    ],
    cues: ['Hands closer', 'Arms straight', 'Never force'],
    breathing: 'Breathe in as the strap rises, out as it lowers.',
    figure: closer,
    secondsPerRep: 8,
  },
}
