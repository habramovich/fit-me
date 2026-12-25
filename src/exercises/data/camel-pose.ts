import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga, side view facing left, kneeling. Lift the chest and lean back with the hips over the knees,
// the hands down behind on two blocks beside the heels. Easier: hands on the lower back. Harder:
// hands on the heels.
const pose = (head: Point, sh: Point, hip: Point, ctrl: Point, el: Point, wr: Point): Pose => ({
  head,
  sh,
  hip,
  ctrl,
  N: limbs(el, wr, [120, 148], [160, 147], [172, 150]),
  F: limbs([el[0] + 4, el[1] - 2], [wr[0] + 4, wr[1] - 1], [126, 146], [166, 145], [178, 148]),
})
const kneel = pose([117, 36], [120, 59], [120, 108], [120, 84], [120, 84], [118, 108])
const onBlocks = pose([168, 90], [146, 76], [118, 108], [122, 60], [154, 100], [160, 124])
const lowerBack = pose([140, 38], [134, 62], [118, 108], [117, 82], [152, 84], [128, 98])
const onHeels = pose([172, 108], [150, 92], [118, 108], [122, 66], [156, 116], [160, 140])

const arrows: FigureSpec['arrows'] = [[{ p: [106, 60], q: [142, 42], bend: 10 }]]
const figure: FigureSpec = {
  view: 'side',
  props: {
    blocks: [
      { x: 162, size: 'tall' },
      { x: 178, size: 'tall' },
    ],
  },
  keyframes: [kneel, onBlocks],
  arrows,
  labels: ['Lift the chest and lean back', 'Come up, chest first'],
  alt: 'Kneeling seen from the side; the chest lifts and the body leans back with the hips over the knees, hands resting on two blocks beside the heels.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [kneel, lowerBack],
  arrows: [[{ p: [104, 52], q: [128, 28], bend: 8 }]],
  labels: ['Lift the chest, hands on the lower back', 'Come back up'],
  alt: 'Kneeling seen from the side; with the hands on the lower back, the chest lifts and the body leans back a little.',
}
const harderFigure: FigureSpec = {
  view: 'side',
  keyframes: [kneel, onHeels],
  arrows,
  labels: ['Lean back and reach for your heels', 'Come up, chest first'],
  alt: 'Kneeling seen from the side; the chest lifts and the body leans back with the hips over the knees, hands reaching the heels.',
}

const steps = [
  'Kneel with your knees hip-width apart, a tall block beside each heel.',
  'Tuck your tailbone, lift your chest and place your hands on your lower back.',
  'Lean back and reach your hands down to the blocks, hips over your knees.',
  'Hold, then press into your shins and come up slowly, chest first.',
]

export const camelPose: Exercise = {
  id: 'camel-pose',
  name: 'Camel pose',
  technique: 'yoga',
  worksAreas: ['chest', 'hips', 'quads', 'upperBack'],
  loadsAreas: ['lowerBack', 'neck', 'knees'],
  equipment: ['mat', 'block'],
  level: 'intermediate',
  phases: ['main'],
  position: 'kneeling',
  intensity: 'moderate',
  tags: [],
  batch: 10,
  caution: 'Come up slowly with your hips over your knees. Skip it with a neck or back injury.',
  standard: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: false },
    steps,
    cues: ['Hips over knees', 'Chest lifts first', 'Chin slightly tucked'],
    breathing: 'Breathe in as you lift your chest; slow breaths while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 10, range: [5, 15], perSide: false },
    equipment: ['mat'],
    steps: [
      'Kneel with your knees hip-width apart.',
      'Place your hands on your lower back, fingers pointing down.',
      'Lift your chest and lean back a little, hips over your knees.',
      'Hold, then come up slowly.',
    ],
    cues: ['Hands on lower back', 'Small lean', 'Chest up'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    equipment: ['mat'],
    steps: [
      steps[0],
      'Tuck your tailbone, lift your chest and lean back.',
      'Reach your hands to your heels, keeping your hips over your knees.',
      'Hold, then come up slowly, chest first.',
    ],
    cues: ['Hands to heels', 'Hips forward', 'Long neck'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
