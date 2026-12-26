import { limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Restful yoga, side view, lying on the back. Lift the hips and rest them on a block. Easier: the
// low side of the block. Harder: one leg stretched long.
const rest: Pose = {
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: limbs([90, 145], [116, 147], [152, 102], [168, 146], [186, 148]),
  F: limbs([88, 143], [114, 145], [148, 102], [162, 146], [180, 148]),
}
const raised = (hipY: number, knee: Point): Pose =>
  withPose(rest, {
    hip: [122, hipY],
    ctrl: [92, 133],
    N: limbs([90, 145], [116, 147], knee, [168, 146], [186, 148]),
    F: limbs([88, 143], [114, 145], [knee[0] - 4, knee[1]], [162, 146], [180, 148]),
  })
const onMedium = raised(121, [157, 104])
const onLow = raised(127, [156, 105])
const oneLong = withPose(onMedium, {
  N: limbs([90, 145], [116, 147], [163, 130], [204, 142], [208, 130]),
})

const arrows: FigureSpec['arrows'] = [[{ p: [112, 108], q: [112, 82], bend: 0 }]]
const make = (top: Pose, size: 'low' | 'medium', label: string, alt: string): FigureSpec => ({
  view: 'side',
  props: { blocks: [{ x: 120, size }] },
  keyframes: [rest, top],
  arrows,
  labels: [label, 'Lift, slide the block out and lower'],
  nose: 'up',
  alt,
})
const figure = make(
  onMedium,
  'medium',
  'Lift your hips and rest them on the block',
  'Lying on the back seen from the side with knees bent; the hips lift and come to rest on a block.',
)
const easierFigure = make(
  onLow,
  'low',
  'Lift your hips and rest them on the low block',
  'Lying on the back seen from the side with knees bent; the hips lift a little and come to rest on a low block.',
)
const harderFigure = make(
  oneLong,
  'medium',
  'Rest on the block and stretch one leg long',
  'Lying on the back seen from the side; the hips rest on a block while one leg stretches long and the other knee stays bent.',
)

const steps = [
  'Lie on your back, knees bent, feet hip-width apart, a block beside you.',
  'Lift your hips and slide the block under the flat bone at the base of your spine.',
  'Let your weight rest on the block, arms by your sides.',
  'Stay and breathe, then lift your hips, take the block away and lower.',
]
const breathing = 'Slow breaths into your belly; let your weight rest on the block.'

export const supportedBridge: Exercise = {
  id: 'supported-bridge',
  name: 'Supported bridge',
  technique: 'yoga',
  worksAreas: ['hips', 'lowerBack', 'glutes'],
  loadsAreas: ['lowerBack'],
  equipment: ['mat', 'block'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Put the block under the flat bone at the base of your spine, not your lower back. Come down if it aches.',
  standard: {
    dose: { kind: 'time', seconds: 60, range: [45, 180], perSide: false },
    steps,
    cues: ['Block under the base of the spine', 'Shoulders on the mat', 'Belly soft'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 45, range: [30, 90], perSide: false },
    steps: [
      steps[0],
      'Lift your hips and slide the block, lying flat, under the base of your spine.',
      steps[2],
      steps[3],
    ],
    cues: ['Lowest side of the block', 'Shoulders on the mat', 'Belly soft'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 45, range: [30, 90], perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Stretch your left leg long, keeping your hips level on the block.',
      'Stay and breathe, then bend the knee again and switch legs.',
    ],
    cues: ['Hips level', 'Leg long', 'Shoulders on the mat'],
    breathing,
    figure: harderFigure,
  },
}
