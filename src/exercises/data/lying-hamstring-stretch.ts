import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga with a strap, side view, lying on the back, head left. The near leg is in a strap: from knee
// over hip, straighten it toward the ceiling. Easier: the other knee stays bent. Harder: the leg
// comes closer to the chest.
type Leg = [kn: Point, an: Point, to: Point]
const BENT: Leg = [
  [148, 102],
  [162, 146],
  [180, 148],
]
const LONG: Leg = [
  [164, 144],
  [206, 146],
  [209, 134],
]
const pose = (el: Point, wr: Point, near: Leg, far: Leg): Pose => ({
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: limbs(el, wr, ...near),
  F: limbs([el[0] - 2, el[1] - 2], [wr[0] - 2, wr[1] - 2], ...far),
})
const holding = (near: Leg, far: Leg) => pose([90, 124], [104, 108], near, far)
const TABLE: Leg = [
  [122, 95],
  [163, 98],
  [167, 86],
]
const UP: Leg = [
  [126, 95],
  [129, 53],
  [118, 48],
]
const CLOSER: Leg = [
  [108, 98],
  [96, 58],
  [86, 50],
]

const strap: NonNullable<FigureSpec['props']> = { strap: { hands: 'both', foot: 'N' } }
const arrows: FigureSpec['arrows'] = [[{ p: [178, 92], q: [152, 50], bend: -8 }]]
const make = (top: Leg, far: Leg, label: string, alt: string): FigureSpec => ({
  view: 'side',
  props: strap,
  keyframes: [holding(TABLE, far), pose([84, 120], [96, 100], top, far)],
  arrows,
  labels: [label, 'Bend the knee to release'],
  nose: 'up',
  alt,
})
const figure = make(
  UP,
  LONG,
  'Straighten the leg toward the ceiling',
  'Lying on the back seen from the side, a strap round one foot; the leg straightens toward the ceiling while the other leg rests long on the mat.',
)
const easierFigure = make(
  UP,
  BENT,
  'Straighten the leg, other knee bent',
  'Lying on the back seen from the side, a strap round one foot; the leg straightens toward the ceiling while the other knee stays bent with the foot down.',
)
const harderFigure = make(
  CLOSER,
  LONG,
  'Straighten the leg and draw it closer',
  'Lying on the back seen from the side, a strap round one foot; the straight leg comes closer toward the chest while the other leg rests long.',
)

const steps = [
  'Lie on your back and loop the strap round the ball of your left foot.',
  'Hold both ends and stretch your right leg long on the mat.',
  'Straighten your left leg toward the ceiling, keeping the knee soft.',
  'Hold, then bend the knee to release and switch legs.',
]
const breathing = 'Slow breaths; let the leg come a little closer on each breath out.'

export const lyingHamstringStretch: Exercise = {
  id: 'lying-hamstring-stretch',
  name: 'Lying hamstring stretch',
  technique: 'yoga',
  worksAreas: ['hamstrings', 'calves', 'hips'],
  loadsAreas: [],
  equipment: ['mat', 'strap'],
  level: 'beginner',
  phases: ['main', 'cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Keep your knee soft. Ease off if you feel the stretch behind the knee rather than the thigh.',
  standard: {
    dose: { kind: 'time', seconds: 40, range: [30, 60], perSide: true },
    steps,
    cues: ['Knee soft', 'Shoulders down', 'Hips stay on the mat'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: [
      steps[0],
      'Hold both ends and keep your right knee bent, foot flat on the mat.',
      steps[2],
      steps[3],
    ],
    cues: ['Other foot down', 'Knee soft', 'Shoulders down'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 60, range: [45, 90], perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Straighten your left leg and draw it gently closer to your chest with the strap.',
      steps[3],
    ],
    cues: ['Leg long', 'Draw in gently', 'Shoulders down'],
    breathing,
    figure: harderFigure,
  },
}
