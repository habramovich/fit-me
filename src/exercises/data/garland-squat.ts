import { limbs } from '../build'
import type { Block, Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga, front view. A wide squat resting on a block, elbows inside the knees, palms together.
// Easier: a higher seat on two blocks. Harder: a lower seat.
type Pair = [Point, Point]
const pose = (
  headY: number,
  shY: number,
  hipY: number,
  [el, wr]: Pair,
  [knX, knY]: Point,
): Pose => ({
  head: [125, headY],
  sh: [125, shY],
  hip: [125, hipY],
  N: limbs(el, wr, [knX, knY], [96, 150], [84, 151]),
  F: limbs([250 - el[0], el[1]], [250 - wr[0], wr[1]], [250 - knX, knY], [154, 150], [166, 151]),
})
const stand: Pose = {
  head: [125, 28],
  sh: [125, 50],
  hip: [125, 98],
  N: limbs([106, 74], [104, 98], [111, 124], [98, 150], [86, 151]),
  F: limbs([144, 74], [146, 98], [139, 124], [152, 150], [164, 151]),
}
const sitting = pose(
  54,
  76,
  124,
  [
    [103, 102],
    [121, 92],
  ],
  [85, 112],
)
const high = pose(
  46,
  68,
  116,
  [
    [104, 94],
    [121, 84],
  ],
  [85, 108],
)
const low = pose(
  64,
  86,
  134,
  [
    [103, 112],
    [121, 102],
  ],
  [84, 116],
)

const ONE: Block[] = [{ x: 125, size: 'tall' }]
const TWO: Block[] = [
  { x: 125, size: 'medium' },
  { x: 125, y: 137, size: 'medium' },
]
const LOW: Block[] = [{ x: 125, size: 'low' }]
const arrows: FigureSpec['arrows'] = [[{ p: [58, 70], q: [58, 108], bend: 0 }]]
const make = (bottom: Pose, blocks: Block[], label: string, alt: string): FigureSpec => ({
  view: 'front',
  props: { blocks },
  keyframes: [stand, bottom],
  arrows,
  labels: [label, 'Stand up'],
  alt,
})
const figure = make(
  sitting,
  ONE,
  'Lower your seat onto the block',
  'Standing with feet wide seen from the front; the knees bend out as the seat lowers onto a block, elbows inside the knees and palms together.',
)
const easierFigure = make(
  high,
  TWO,
  'Lower your seat onto two blocks',
  'Standing with feet wide seen from the front; the knees bend as the seat lowers onto two stacked blocks, palms together at the chest.',
)
const harderFigure = make(
  low,
  LOW,
  'Sink down onto the low block',
  'Standing with feet wide seen from the front; the knees bend deeply as the seat lowers onto a low block, elbows inside the knees and palms together.',
)

const steps = [
  'Stand with your feet wider than your hips, toes turned out, a tall block behind you.',
  'Bend your knees and lower your seat onto the block.',
  'Bring your elbows inside your knees, palms together, and lift your chest.',
  'Hold, then press into your feet to stand.',
]
const breathing = 'Slow breaths; grow tall through your back on each breath in.'

export const garlandSquat: Exercise = {
  id: 'garland-squat',
  name: 'Garland squat',
  technique: 'yoga',
  worksAreas: ['hips', 'ankles', 'lowerBack'],
  loadsAreas: ['knees', 'ankles'],
  equipment: ['block'],
  level: 'beginner',
  phases: ['main', 'cooldown'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Rest your heels on a folded mat if they lift. Skip it if your knees hurt in a deep bend.',
  standard: {
    dose: { kind: 'time', seconds: 40, range: [30, 60], perSide: false },
    steps,
    cues: ['Heels down', 'Knees out over toes', 'Chest tall'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: false },
    steps: [
      'Stand with your feet wider than your hips, toes turned out, two stacked blocks behind you.',
      'Bend your knees and lower your seat onto the blocks.',
      steps[2],
      steps[3],
    ],
    cues: ['Sit high', 'Heels down', 'Chest tall'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 45, range: [30, 60], perSide: false },
    steps: [
      'Stand with your feet wider than your hips, toes turned out, a low block behind you.',
      'Bend your knees and sink down until your seat rests on the block.',
      steps[2],
      steps[3],
    ],
    cues: ['Sit low', 'Heels down', 'Elbows press the knees out'],
    breathing,
    figure: harderFigure,
  },
}
