import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// The deadlift with most of the weight on one leg. Side view facing left, a kettlebell held in both
// hands. The near foot is flat in front; the far foot rests back on its toes beside the front heel,
// like a kickstand. Hinge from the hips over the front leg, then stand.
const bell = { hand: 'both', hang: 'down' } as const
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([94, 76], [88, 102], [100, 126], [100, 150], [88, 151]),
  F: limbs([98, 75], [92, 101], [110, 124], [120, 144], [113, 151]),
}
const hinged: Pose = {
  head: [59, 52],
  sh: [81, 62],
  hip: [124, 92],
  N: limbs([81, 90], [82, 118], [116, 122], [104, 150], [92, 151]),
  F: limbs([85, 89], [86, 117], [134, 120], [142, 143], [134, 151]),
}
const shallow: Pose = {
  head: [74, 35],
  sh: [88, 54],
  hip: [116, 94],
  N: limbs([87, 82], [86, 110], [110, 124], [104, 150], [92, 151]),
  F: limbs([91, 81], [90, 109], [126, 121], [134, 143], [127, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [standing, hinged],
  arrows: [
    [
      { p: [112, 80], q: [140, 80], bend: 0 },
      { p: [58, 96], q: [58, 122], bend: 0 },
    ],
  ],
  labels: ['Push the hips back over the front leg', 'Drive the hips forward to stand tall'],
  breath: ['in', 'out'],
  alt: 'Standing with one foot flat in front and the other back on its toes, a kettlebell held in both hands, seen from the side; breathing in, the hips push back over the front leg and the back stays flat as the bell lowers toward the shin; breathing out, the body stands tall.',
}

const shallowFigure: FigureSpec = {
  ...figure,
  keyframes: [standing, shallow],
  arrows: [
    [
      { p: [112, 78], q: [132, 78], bend: 0 },
      { p: [66, 92], q: [66, 112], bend: 0 },
    ],
  ],
  labels: ['Push the hips back a little', 'Stand tall'],
  alt: 'Standing with one foot flat in front and the other back on its toes, a kettlebell held in both hands, seen from the side; breathing in, the hips push back part of the way; breathing out, the body stands tall.',
}

const slowFigure: FigureSpec = {
  ...figure,
  labels: ['Lower slowly over three seconds', 'Drive the hips forward to stand tall'],
}

const steps = [
  'Stand with the kettlebell on the floor just in front of your feet. Choose a weight you can lift with good form.',
  'Step one foot back a little and rest it on its toes beside the front heel: the front leg takes most of the weight.',
  'Breathe in, push your hips back with a flat back and take the handle with both hands.',
  'Breathe out and drive your hips forward to stand tall. Do all the reps, then change legs.',
]

export const kickstandDeadlift: Exercise = {
  id: 'kickstand-deadlift',
  name: 'Kickstand deadlift',
  technique: 'strength',
  worksAreas: ['glutes', 'hamstrings', 'lowerBack', 'core'],
  loadsAreas: ['lowerBack'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 9,
  caution:
    'Keep your back flat and hinge from the hips. Use a light bell until the hinge feels natural.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps,
    cues: ['Weight on the front leg', 'Hips back, back flat', 'Stand tall'],
    breathing: 'Breathe in as you hinge down, out as you stand.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps: [
      'Stand with the kettlebell held in both hands in front of your thighs.',
      'Step one foot back a little and rest it on its toes beside the front heel.',
      'Breathe in and push your hips back only a little, back flat, the bell sliding down your thighs.',
      'Breathe out and stand tall. Do all the reps, then change legs.',
    ],
    cues: ['Small hinge', 'Back flat', 'Stand tall'],
    breathing: 'Breathe in as you hinge, out as you stand.',
    figure: shallowFigure,
    secondsPerRep: 4,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Breathe in and lower the bell slowly, counting three, hips back and back flat.',
      'Breathe out and drive your hips forward to stand tall. Do all the reps, then change legs.',
    ],
    cues: ['Three seconds down', 'Back flat', 'Stand tall'],
    breathing: 'Breathe in as you lower slowly, out as you stand.',
    figure: slowFigure,
    secondsPerRep: 6,
  },
}
