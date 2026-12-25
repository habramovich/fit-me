import { SIDE_STANDING, limbs, shift } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga balance, side view facing left, standing on the far leg. Tip forward until the body and the
// near leg are level, hands on the hips. Easier: the back toes stay on the mat, body halfway.
// Harder: the arms reach forward.
const start: Pose = {
  ...shift(SIDE_STANDING, 20, 0),
  N: limbs([138, 74], [124, 94], [120, 126], [120, 150], [108, 151]),
  F: limbs([142, 72], [128, 92], [125, 126], [125, 150], [113, 151]),
}
const level: Pose = {
  head: [52, 84],
  sh: [74, 90],
  hip: [124, 92],
  N: limbs([94, 76], [118, 90], [150, 92], [176, 93], [178, 105]),
  F: limbs([98, 74], [122, 88], [124, 121], [125, 150], [113, 151]),
}
const figure: FigureSpec = {
  view: 'side',
  keyframes: [start, level],
  arrows: [
    [
      { p: [96, 36], q: [52, 60], bend: -10 },
      { p: [146, 146], q: [178, 112], bend: 12 },
    ],
  ],
  labels: ['Tip forward as the back leg lifts', 'Stand tall again'],
  alt: 'Standing on one leg seen from the side; the body tips forward until it and the lifted back leg are level with the floor, hands on the hips.',
}

const half: Pose = {
  head: [74, 52],
  sh: [89, 69],
  hip: [126, 100],
  N: limbs([112, 66], [124, 94], [150, 123], [170, 142], [172, 151]),
  F: limbs([116, 64], [128, 92], [124, 124], [125, 150], [113, 151]),
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [start, half],
  arrows: [[{ p: [96, 26], q: [64, 34], bend: -8 }]],
  labels: ['Tip halfway, back toes on the mat', 'Stand tall again'],
  alt: 'Standing seen from the side, hands on the hips; the body tips forward halfway while the back toes stay on the mat.',
}

const reach: Pose = {
  head: [52, 82],
  sh: [74, 90],
  hip: [124, 92],
  N: limbs([50, 96], [26, 98], [150, 92], [176, 93], [178, 105]),
  F: limbs([54, 94], [30, 96], [124, 121], [125, 150], [113, 151]),
}
const harderFigure: FigureSpec = {
  view: 'side',
  keyframes: [start, reach],
  arrows: [
    [
      { p: [96, 36], q: [52, 60], bend: -10 },
      { p: [146, 146], q: [178, 112], bend: 12 },
    ],
  ],
  labels: ['Tip forward, arms reaching ahead', 'Stand tall again'],
  alt: 'Standing on one leg seen from the side; the body tips forward level with the floor, the back leg lifted and both arms reaching forward.',
}

const steps = [
  'Stand tall with your hands on your hips, near a wall or chair.',
  'Shift your weight onto your left leg, knee soft.',
  'Tip forward from your hips as your right leg reaches back, until your body and leg are level.',
  'Keep your hips facing the floor and hold, then stand tall and switch legs.',
]

export const warriorThree: Exercise = {
  id: 'warrior-three',
  name: 'Warrior three',
  technique: 'yoga',
  worksAreas: ['glutes', 'hamstrings', 'core', 'ankles'],
  loadsAreas: ['ankles', 'lowerBack'],
  equipment: ['none'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['balance', 'boneLoading'],
  batch: 10,
  caution:
    'Keep a wall or chair within reach and your hips level. Come up higher if your lower back works too hard.',
  standard: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: true },
    steps,
    cues: ['Hips level', 'Back leg long', 'Soft standing knee'],
    breathing: 'Breathe out as you tip forward; slow breaths while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: true },
    steps: [
      steps[0],
      'Step your right foot back and rest its toes on the mat.',
      'Tip your body forward about halfway, back long.',
      'Hold, then stand tall and switch legs.',
    ],
    cues: ['Toes stay down', 'Back long', 'Small tip'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      steps[1],
      'Tip forward from your hips as your right leg reaches back, until your body and leg are level.',
      'Reach both arms forward beside your ears.',
      'Hold, then stand tall and switch legs.',
    ],
    cues: ['Arms long', 'Hips level', 'Eyes on the floor'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
