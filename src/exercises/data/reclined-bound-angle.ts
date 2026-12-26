import { limbs } from '../build'
import type { Block, Exercise, FigureSpec, Pose } from '../types'

// Restful yoga, side view, lying on the back. The soles of the feet come together and the knees
// fall apart on to blocks; the thighs are drawn short because the knees fall toward the viewer.
// Easier: feet further away, higher blocks.
const kneesUp: Pose = {
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: limbs([91, 145], [118, 148], [150, 102], [166, 146], [182, 148]),
  F: limbs([89, 143], [116, 146], [158, 100], [174, 144], [188, 146]),
}
const arms = { N: [kneesUp.N.el, kneesUp.N.wr], F: [kneesUp.F.el, kneesUp.F.wr] } as const
const open: Pose = {
  ...kneesUp,
  N: limbs(...arms.N, [147, 133], [176, 146], [188, 142]),
  F: limbs(...arms.F, [171, 131], [184, 144], [194, 140]),
}
const supported: Pose = {
  ...kneesUp,
  N: limbs(...arms.N, [151, 128], [190, 146], [202, 142]),
  F: limbs(...arms.F, [175, 126], [197, 144], [208, 140]),
}

const LOW: Block[] = [
  { x: 146, size: 'low' },
  { x: 171, size: 'low' },
]
const MEDIUM: Block[] = [
  { x: 150, size: 'medium' },
  { x: 175, size: 'medium' },
]
const arrows: FigureSpec['arrows'] = [[{ p: [162, 90], q: [188, 118], bend: -8 }]]
const figure: FigureSpec = {
  view: 'side',
  props: { blocks: LOW },
  keyframes: [kneesUp, open],
  arrows,
  labels: ['Feet together, knees rest on the blocks', 'Draw the knees up'],
  nose: 'up',
  alt: 'Lying on the back seen from the side; the soles of the feet come together and the knees fall apart to rest on low blocks.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  props: { blocks: MEDIUM },
  keyframes: [kneesUp, supported],
  arrows,
  labels: ['Feet further away, knees on the blocks', 'Draw the knees up'],
  nose: 'up',
  alt: 'Lying on the back seen from the side; the soles of the feet come together further from the hips and the knees rest on higher blocks.',
}

const steps = [
  'Lie on your back, knees bent, a block lying beside each leg.',
  'Bring the soles of your feet together.',
  'Let your knees fall apart and rest them on the blocks, arms by your sides.',
  'Stay and breathe, then draw your knees up with your hands.',
]
const breathing = 'Slow breaths into your belly; let your hips soften on each breath out.'

export const reclinedBoundAngle: Exercise = {
  id: 'reclined-bound-angle',
  name: 'Reclined bound angle',
  technique: 'yoga',
  worksAreas: ['hips', 'chest'],
  loadsAreas: [],
  equipment: ['mat', 'block'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Keep your knees resting on the blocks so your groin doesn’t strain. Raise them higher if it pulls.',
  standard: {
    dose: { kind: 'time', seconds: 90, range: [60, 180], perSide: false },
    steps,
    cues: ['Knees supported', 'Belly soft', 'Shoulders heavy'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 60, range: [45, 180], perSide: false },
    steps: [
      'Lie on your back, knees bent, a taller block beside each leg.',
      'Bring the soles of your feet together, well away from your hips.',
      steps[2],
      steps[3],
    ],
    cues: ['Feet further away', 'Higher blocks', 'Belly soft'],
    breathing,
    figure: easierFigure,
  },
}
