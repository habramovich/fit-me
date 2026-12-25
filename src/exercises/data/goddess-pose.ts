import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, front view, wide stance. Bend both knees out over the ankles and sink, the body upright.
// Easier: a shallow bend, hands on the thighs. Harder: deeper, arms out with the forearms up.
type Pts = [number, number][]
const pose = (
  head: [number, number],
  sh: [number, number],
  hip: [number, number],
  nArm: Pts,
  fArm: Pts,
  kn: number,
  knY: number,
): Pose => ({
  head,
  sh,
  hip,
  N: limbs(nArm[0], nArm[1], [125 - kn, knY], [80, 150], [68, 151]),
  F: limbs(fArm[0], fArm[1], [125 + kn, knY], [170, 150], [182, 151]),
})
const stand = pose(
  [125, 26],
  [125, 48],
  [125, 96],
  [
    [106, 72],
    [104, 96],
  ],
  [
    [144, 72],
    [146, 96],
  ],
  27,
  123,
)
const sink = pose(
  [125, 42],
  [125, 64],
  [125, 112],
  [
    [104, 90],
    [121, 76],
  ],
  [
    [146, 90],
    [129, 76],
  ],
  43,
  122,
)
const shallow = pose(
  [125, 34],
  [125, 56],
  [125, 104],
  [
    [97, 86],
    [100, 116],
  ],
  [
    [153, 86],
    [150, 116],
  ],
  35,
  123,
)
const deep = pose(
  [125, 50],
  [125, 72],
  [125, 120],
  [
    [82, 76],
    [82, 50],
  ],
  [
    [168, 76],
    [168, 50],
  ],
  47,
  126,
)

const arrows: FigureSpec['arrows'] = [
  [
    { p: [48, 76], q: [48, 108], bend: 0 },
    { p: [176, 108], q: [194, 122], bend: -4 },
  ],
]
const figure: FigureSpec = {
  view: 'front',
  keyframes: [stand, sink],
  arrows,
  labels: ['Bend both knees and sink', 'Straighten up'],
  alt: 'Standing in a wide stance seen from the front; both knees bend out over the ankles as the hips sink, the body upright and the hands together at the chest.',
}
const easierFigure: FigureSpec = {
  view: 'front',
  keyframes: [stand, shallow],
  arrows,
  labels: ['Bend a little, hands on the thighs', 'Straighten up'],
  alt: 'Standing in a wide stance seen from the front; both knees bend a little with the hands resting on the thighs.',
}
const harderFigure: FigureSpec = {
  view: 'front',
  keyframes: [stand, deep],
  arrows,
  labels: ['Sink lower with the arms up', 'Straighten up'],
  alt: 'Standing in a wide stance seen from the front; the knees bend deeply while the upper arms reach out level with the forearms pointing up.',
}

const steps = [
  'Stand with your feet wide, toes turned out.',
  'Bend both knees out over your toes and sink your hips.',
  'Keep your back upright and press your palms together at your chest.',
  'Hold, then press into your feet to straighten.',
]

export const goddessPose: Exercise = {
  id: 'goddess-pose',
  name: 'Goddess pose',
  technique: 'yoga',
  worksAreas: ['quads', 'hips', 'glutes'],
  loadsAreas: ['knees'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 10,
  caution: 'Keep your knees pointing the same way as your toes. Rise a little if your knees ache.',
  standard: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    steps,
    cues: ['Knees out over toes', 'Tall spine', 'Soft shoulders'],
    breathing: 'Breathe out as you sink; slow breaths while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: false },
    steps: [
      steps[0],
      'Bend your knees only a little and rest your hands on your thighs.',
      'Keep your back upright.',
      'Hold, then straighten.',
    ],
    cues: ['Small bend', 'Hands on thighs', 'Tall spine'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: false },
    steps: [
      steps[0],
      'Sink your hips lower, knees out over your toes.',
      'Lift your upper arms level with the floor, forearms pointing up.',
      'Hold, then press into your feet to straighten.',
    ],
    cues: ['Sit low', 'Elbows level', 'Ribs down'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
