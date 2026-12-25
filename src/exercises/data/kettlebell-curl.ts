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

// Harder (016): the hammer curl, one hand on the handle, the other arm by the side.
const hammerBell = { hand: 'N', hang: 'down' } as const
const hammerDown: Pose = {
  ...down,
  N: limbs([100, 76], [99, 100], [102, 126], [100, 150], [88, 151]),
  F: limbs([104, 75], [103, 99], [106, 126], [105, 150], [93, 151]),
}
const hammerUp: Pose = {
  ...hammerDown,
  N: limbs([100, 76], [88, 56], [102, 126], [100, 150], [88, 151]),
}
const hammerFigure: FigureSpec = {
  view: 'side',
  props: { bell: hammerBell },
  keyframes: [hammerDown, hammerUp],
  arrows: [[{ p: [76, 104], q: [74, 62], bend: -12 }]],
  labels: ['Curl the bell up to your shoulder', 'Lower it slowly'],
  breath: ['out', 'in'],
  alt: 'Standing with a kettlebell hanging by the handle in one hand, seen from the side; breathing out, the elbow bends and the bell curls up toward the shoulder; breathing in, it lowers slowly.',
}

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
  caution:
    'Keep your elbows by your sides and your back still; don’t swing the bell. Use a lighter bell if your elbows ache.',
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
  harder: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps: [
      'Stand tall holding the kettlebell by the handle in one hand, thumb forward, arm straight.',
      'Breathe out and bend your elbow to curl the bell up toward your shoulder, elbow close to your side.',
      'Breathe in and lower it slowly until your arm is straight.',
      'Finish your reps, then switch hands.',
    ],
    cues: ['Elbow by your side', 'No swinging', 'Lower slowly'],
    breathing: 'Breathe out as you curl, in as you lower.',
    figure: hammerFigure,
    secondsPerRep: 4,
  },
}
