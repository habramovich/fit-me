import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Leg strength and balance, easier on the knees than a forward lunge. Side view facing left, a
// kettlebell held at the chest with both hands (as in the goblet squat). The far leg steps back and
// the back knee lowers toward the mat; then it steps back in. Easier: the bell in one hand and the
// other hand on a chair back, with a smaller step.
const bell = { hand: 'both', hang: 'down' } as const
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([94, 72], [87, 57], [102, 126], [100, 150], [88, 151]),
  F: limbs([98, 72], [91, 57], [106, 126], [105, 150], [93, 151]),
}
const bottom: Pose = {
  head: [126, 50],
  sh: [128, 72],
  hip: [130, 120],
  N: limbs([122, 94], [115, 79], [98, 120], [100, 150], [88, 151]),
  F: limbs([126, 94], [119, 79], [148, 142], [164, 146], [172, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [standing, bottom],
  arrows: [
    [
      { p: [112, 146], q: [166, 140], bend: -8 },
      { p: [156, 90], q: [156, 116], bend: 0 },
    ],
  ],
  labels: ['Step back and lower the back knee', 'Push through the front foot to step in'],
  breath: ['in', 'out'],
  alt: 'Standing with a kettlebell held at the chest in both hands, seen from the side; breathing in, one leg steps back and the back knee lowers toward the mat with the body upright; breathing out, the front leg pushes and the back foot steps in to standing.',
}

const pauseFigure: FigureSpec = {
  ...figure,
  labels: ['Step back, lower, and pause for two seconds', 'Push through the front foot to step in'],
}

// Easier: the bell hangs in the near hand; the far hand rests on the back of a chair in front.
const CHAIR: [number, number] = [20, 117]
const chairBell = { hand: 'N', hang: 'down' } as const
const chairStanding: Pose = {
  ...standing,
  N: limbs([100, 76], [99, 100], [102, 126], [100, 150], [88, 151]),
  F: limbs([88, 72], [70, 62], [106, 126], [105, 150], [93, 151]),
}
const chairBottom: Pose = {
  head: [116, 41],
  sh: [118, 64],
  hip: [120, 114],
  N: limbs([116, 90], [115, 114], [92, 122], [100, 150], [88, 151]),
  F: limbs([94, 63], [70, 62], [138, 138], [158, 142], [164, 151]),
}
const chairFigure: FigureSpec = {
  view: 'side',
  props: { bell: chairBell, chair: CHAIR },
  keyframes: [chairStanding, chairBottom],
  arrows: [[{ p: [112, 146], q: [160, 140], bend: -8 }]],
  labels: ['Take a short step back and bend both knees', 'Push through the front foot to step in'],
  breath: ['in', 'out'],
  alt: 'Standing with one hand on the back of a chair and a kettlebell hanging in the other hand, seen from the side; breathing in, one leg takes a short step back and both knees bend; breathing out, the back foot steps in to standing.',
}

const steps = [
  'Stand tall holding the kettlebell at your chest with both hands round the horns, elbows down. Choose a weight you can control.',
  'Breathe in and take a long step back with one foot, lowering the back knee toward the mat. Keep your body upright.',
  'Breathe out and push through the front foot to step back in.',
  'Change legs each time, or do all the reps on one side and then the other.',
]

export const gobletReverseLunge: Exercise = {
  id: 'goblet-reverse-lunge',
  name: 'Goblet reverse lunge',
  technique: 'strength',
  worksAreas: ['quads', 'glutes', 'hamstrings', 'core'],
  loadsAreas: ['knees'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading', 'balance'],
  batch: 9,
  caution:
    'Learn it without the bell first and take a short step back. Skip it if your front knee hurts.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps,
    cues: ['Body upright', 'Front knee over the ankle', 'Push through the front heel'],
    breathing: 'Breathe in as you step back and lower, out as you step in.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 2, perSide: true },
    equipment: ['kettlebell', 'chair'],
    steps: [
      'Stand behind a sturdy chair with one hand on its back and the kettlebell hanging in the other hand.',
      'Breathe in and take a short step back with the leg on the bell side, bending both knees a little.',
      'Breathe out and push through the front foot to step back in.',
      'Do all the reps, then turn round and change sides.',
    ],
    cues: ['Short step', 'Hand on the chair', 'Body upright'],
    breathing: 'Breathe in as you step back, out as you step in.',
    figure: chairFigure,
    secondsPerRep: 4,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps: [
      steps[0],
      'Breathe in, step back and lower the back knee toward the mat, then hold still for two seconds.',
      steps[2],
      steps[3],
    ],
    cues: ['Two-second pause', 'Body upright', 'Push through the front heel'],
    breathing: 'Breathe in as you step back, keep breathing in the pause, out as you step in.',
    figure: pauseFigure,
    secondsPerRep: 6,
  },
}
