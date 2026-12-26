import { limbs } from '../build'
import type { Block, Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga, side view facing left. From hands and knees, the near knee slides forward, its shin angled
// under the body, the far leg stretches long behind and the hip rests on a block. Easier: two
// stacked blocks. Harder: folded forward over the shin.
const allFours: Pose = {
  head: [62, 96],
  sh: [86, 106],
  hip: [140, 104],
  N: limbs([85, 127], [84, 148], [116, 138], [156, 144], [167, 146]),
  F: limbs([89, 125], [88, 146], [144, 146], [186, 148], [196, 150]),
}
const down = (head: Point, sh: Point, hip: Point, el: Point, wr: Point, far: Point): Pose => ({
  head,
  sh,
  hip,
  N: limbs(el, wr, [92, 143], [119, 147], [130, 148]),
  F: limbs([el[0] + 4, el[1] - 2], [wr[0] + 4, wr[1] - 2], far, [210, 146], [220, 148]),
})
const seated = down([72, 78], [90, 92], [130, 128], [80, 120], [76, 146], [170, 142])
const high = down([75, 72], [92, 90], [130, 118], [83, 118], [76, 146], [171, 135])
const folded = down([60, 132], [84, 122], [130, 128], [68, 144], [44, 148], [170, 142])

const arrows: FigureSpec['arrows'] = [[{ p: [160, 78], q: [152, 110], bend: -6 }]]
const LOW: Block[] = [{ x: 132, size: 'low' }]
const STACKED: Block[] = [
  { x: 132, size: 'low' },
  { x: 132, y: 142, size: 'low' },
]
const make = (top: Pose, blocks: Block[], label: string, alt: string): FigureSpec => ({
  view: 'side',
  props: { blocks },
  keyframes: [allFours, top],
  arrows,
  labels: [label, 'Come back to hands and knees'],
  alt,
})
const figure = make(
  seated,
  LOW,
  'Slide the knee forward and lower the hip',
  'On hands and knees seen from the side; one knee slides forward and the other leg stretches long behind as the hip comes to rest on a block, hands on the mat in front.',
)
const easierFigure = make(
  high,
  STACKED,
  'Slide the knee forward onto two blocks',
  'On hands and knees seen from the side; one knee slides forward and the other leg stretches behind as the hip rests high on two stacked blocks.',
)
const harderFigure = make(
  folded,
  LOW,
  'Lower the hip and fold forward',
  'On hands and knees seen from the side; with the hip resting on a block and the other leg long behind, the body folds forward over the front shin.',
)

const steps = [
  'Start on your hands and knees with a block beside your hips.',
  'Slide your left knee forward toward your left wrist, the shin angled across the mat.',
  'Stretch your right leg long behind you and rest your left hip on the block.',
  'Keep your hands down in front. Hold, then switch sides.',
]
const breathing = 'Slow breaths; let your hips feel heavy on the block with each breath out.'

export const pigeonPose: Exercise = {
  id: 'pigeon-pose',
  name: 'Pigeon pose',
  technique: 'yoga',
  worksAreas: ['hips', 'glutes', 'quads'],
  loadsAreas: ['knees'],
  equipment: ['mat', 'block'],
  level: 'intermediate',
  phases: ['main', 'cooldown'],
  position: 'kneeling',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Skip it if your front knee hurts and do the Figure four stretch instead. Keep your hips square.',
  standard: {
    dose: { kind: 'time', seconds: 45, range: [30, 60], perSide: true },
    steps,
    cues: ['Hips square', 'Back leg long', 'Rest on the block'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: [
      'Start on your hands and knees with two blocks stacked beside your hips.',
      steps[1],
      'Stretch your right leg long behind you and rest your left hip on the two blocks.',
      steps[3],
    ],
    cues: ['Sit high', 'Hands carry some weight', 'Back leg long'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 60, range: [45, 90], perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Walk your hands forward and fold over your front shin. Hold, then switch sides.',
    ],
    cues: ['Fold from the hips', 'Arms long', 'Hips stay on the block'],
    breathing,
    figure: harderFigure,
  },
}
