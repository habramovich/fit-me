import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, side view, lying face down (head left). With the hands under the shoulders, lift the chest
// a little, elbows bent, hips on the mat. Easier: a small lift. Harder: the hands hover at the top.
const flat: Pose = {
  head: [44, 140],
  sh: [68, 140],
  hip: [126, 141],
  N: limbs([86, 134], [72, 149], [168, 144], [210, 146], [220, 150]),
  F: limbs([88, 132], [74, 147], [166, 142], [208, 144], [218, 148]),
}
const lifted = (head: Pose['head'], sh: Pose['sh'], ctrlY: number, el: [number, number]): Pose => ({
  ...flat,
  head,
  sh,
  ctrl: [104, ctrlY],
  N: { ...flat.N, el },
  F: { ...flat.F, el: [el[0] + 2, el[1] - 2] },
})
const up = lifted([60, 94], [76, 112], 138, [92, 130])
const small = lifted([52, 112], [72, 126], 142, [92, 134])
const hover: Pose = {
  ...up,
  N: { ...up.N, el: [90, 128], wr: [70, 140] },
  F: { ...up.F, el: [92, 126], wr: [72, 138] },
}

const arrows: FigureSpec['arrows'] = [[{ p: [32, 126], q: [34, 92], bend: 6 }]]
const make = (top: Pose, label: string, alt: string): FigureSpec => ({
  view: 'side',
  keyframes: [flat, top],
  arrows,
  labels: [label, 'Lower down'],
  breath: ['in', 'out'],
  alt,
})
const figure = make(
  up,
  'Press gently and lift the chest',
  'Lying face down seen from the side with the hands under the shoulders; breathing in, the chest lifts with the elbows bent and the hips down; breathing out, it lowers.',
)
const easierFigure = make(
  small,
  'Lift the chest a little',
  'Lying face down seen from the side; breathing in, the chest lifts a little with the elbows bent; breathing out, it lowers.',
)
const harderFigure = make(
  hover,
  'Lift the chest, hands just off the mat',
  'Lying face down seen from the side; breathing in, the chest lifts and the hands hover just off the mat; breathing out, it lowers.',
)

const steps = [
  'Lie on your front, legs long, hands on the mat under your shoulders.',
  'Breathe in and lift your chest, keeping your elbows bent and close to your body.',
  'Keep your hips and legs on the mat and your neck long.',
  'Breathe out and lower.',
]

export const cobra: Exercise = {
  id: 'cobra',
  name: 'Cobra',
  technique: 'yoga',
  worksAreas: ['upperBack', 'lowerBack', 'chest'],
  loadsAreas: ['lowerBack', 'wrists'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 10,
  caution: 'Keep your elbows bent and stay low. Lie flat again if your lower back pinches.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: false },
    steps,
    cues: ['Elbows close', 'Shoulders down', 'Hips stay on the mat'],
    breathing: 'Breathe in as you lift, out as you lower.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 1, perSide: false },
    steps: [
      steps[0],
      'Breathe in and lift your chest just a little off the mat.',
      'Breathe out and lower.',
    ],
    cues: ['Small lift', 'Neck long', 'Legs relaxed'],
    breathing: 'Breathe in as you lift, out as you lower.',
    figure: easierFigure,
    secondsPerRep: 5,
  },
  harder: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps: [
      steps[0],
      'Breathe in and lift your chest, then hover your hands just off the mat.',
      'Hold for a moment using your back muscles.',
      'Breathe out, set your hands down and lower.',
    ],
    cues: ['Hands hover', 'Neck long', 'Hips down'],
    breathing: 'Breathe in as you lift, out as you lower.',
    figure: harderFigure,
    secondsPerRep: 6,
  },
}
