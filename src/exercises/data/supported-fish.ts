import { limbs } from '../build'
import type { Block, Exercise, FigureSpec, Point, Pose } from '../types'

// Restful yoga, side view, head left. From sitting, lean back on to a block under the upper back,
// the head supported. Easier: a low block, the head on a cushion (in the steps, not drawn).
const sitting: Pose = {
  head: [72, 88],
  sh: [88, 104],
  hip: [128, 138],
  N: limbs([74, 128], [70, 148], [170, 144], [210, 146], [213, 134]),
  F: limbs([78, 126], [76, 146], [166, 142], [206, 144], [209, 132]),
}
const lying = (head: Point, sh: Point, ctrl: Point): Pose => ({
  head,
  sh,
  ctrl,
  hip: [128, 138],
  N: limbs([99, 141], [118, 148], [170, 144], [210, 146], [213, 134]),
  F: limbs([101, 139], [120, 146], [166, 142], [206, 144], [209, 132]),
})

const MEDIUM: Block[] = [
  { x: 84, size: 'medium' },
  { x: 46, size: 'medium' },
]
const LOW: Block[] = [{ x: 84, size: 'low' }]
const arrows: FigureSpec['arrows'] = [[{ p: [70, 66], q: [38, 100], bend: -8 }]]
const figure: FigureSpec = {
  view: 'side',
  props: { blocks: MEDIUM },
  keyframes: [sitting, lying([50, 123], [78, 119], [102, 118])],
  arrows,
  labels: ['Lean back onto the blocks', 'Roll to your side to come up'],
  nose: 'right',
  alt: 'Seen from the side, sitting and then lying back with one block under the upper back and another under the head, the chest open and the legs long.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  props: { blocks: LOW },
  keyframes: [sitting, lying([50, 136], [78, 126], [102, 124])],
  arrows,
  labels: ['Lean back onto the low block', 'Roll to your side to come up'],
  nose: 'right',
  alt: 'Seen from the side, sitting and then lying back with a low block under the upper back and the head resting low, legs long.',
}

const steps = [
  'Sit with your legs long, one block behind your upper back and one for your head.',
  'Lean back on your hands, then your elbows.',
  'Rest your upper back and head on the blocks and let your arms lie by your sides.',
  'Stay and breathe, then roll to one side to come up.',
]
const breathing = 'Slow breaths into your chest; let your shoulders fall open on each breath out.'

export const supportedFish: Exercise = {
  id: 'supported-fish',
  name: 'Supported fish',
  technique: 'yoga',
  worksAreas: ['chest', 'shoulders', 'upperBack'],
  loadsAreas: ['neck'],
  equipment: ['mat', 'block'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Keep your head supported, never hanging. Skip it with a neck injury, and roll to your side to come out.',
  standard: {
    dose: { kind: 'time', seconds: 60, range: [45, 180], perSide: false },
    steps,
    cues: ['Head supported', 'Shoulders heavy', 'Soft face'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 45, range: [30, 90], perSide: false },
    steps: [
      'Sit with your legs long, a low block behind your upper back and a cushion for your head.',
      steps[1],
      'Rest your upper back on the block and your head on the cushion.',
      steps[3],
    ],
    cues: ['Head on the cushion', 'Small lift', 'Shoulders heavy'],
    breathing,
    figure: easierFigure,
  },
}
