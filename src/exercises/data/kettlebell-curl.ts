import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Arm strength. Side view facing left, a kettlebell held by the horns in both hands. Bend the
// elbows to bring it to the chest, lower it slowly.
const bell = { hand: 'both', hang: 'down' } as const
const down: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([94, 76], [88, 102], [102, 126], [100, 150], [88, 151]),
  F: limbs([98, 75], [92, 101], [106, 126], [105, 150], [93, 151]),
}
const up: Pose = {
  ...down,
  N: limbs([96, 78], [88, 56], [102, 126], [100, 150], [88, 151]),
  F: limbs([100, 77], [92, 55], [106, 126], [105, 150], [93, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [down, up],
  arrows: [[{ p: [74, 100], q: [72, 62], bend: -12 }]],
  labels: ['Bend the elbows and curl the bell to your chest', 'Lower it slowly'],
  breath: ['out', 'in'],
  alt: 'Standing and holding a kettlebell by the horns in both hands with the arms straight, seen from the side; breathing out, the elbows bend and the bell curls up to the chest; breathing in, it lowers slowly.',
}

const steps = [
  'Stand tall with your feet hip-width apart, holding the kettlebell by the horns with both hands, arms straight. Choose a weight you can lift with good form.',
  'Breathe out and bend your elbows to curl the bell up to your chest, keeping your elbows close to your sides.',
  'Breathe in and lower the bell slowly until your arms are straight.',
]

export const kettlebellCurl: Exercise = {
  id: 'kettlebell-curl',
  name: 'Kettlebell curl',
  technique: 'strength',
  worksAreas: ['arms'],
  loadsAreas: [],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  standard: {
    dose: { kind: 'reps', reps: 10, range: [8, 12], sets: 2, perSide: false },
    steps,
    cues: ['Elbows by your sides', 'Don’t swing', 'Lower slowly'],
    breathing: 'Breathe out as you curl, in as you lower.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps: [
      'Stand tall, holding a lighter kettlebell by the horns with both hands, arms straight.',
      'Breathe out and curl the bell up to your chest, elbows by your sides.',
      'Breathe in and lower it slowly.',
    ],
    cues: ['Lighter bell', 'Elbows by your sides', 'Lower slowly'],
    breathing: 'Breathe out as you curl, in as you lower.',
    figure,
    secondsPerRep: 4,
  },
}
