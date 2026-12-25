import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Mobility warm-up for the wrists. Side view facing left, on hands and knees: rock back, then
// forward over the hands, palms flat. Easier: standing, hands on a wall, leaning in and out.
const back: Pose = {
  head: [72, 98],
  sh: [96, 102],
  hip: [168, 118],
  N: limbs([86, 126], [76, 148], [150, 148], [194, 150], [204, 150]),
  F: limbs([92, 126], [82, 148], [144, 148], [188, 150], [198, 150]),
}
const forward: Pose = {
  head: [38, 90],
  sh: [60, 100],
  hip: [140, 108],
  N: limbs([68, 126], [76, 148], [150, 148], [194, 150], [204, 150]),
  F: limbs([74, 126], [82, 148], [144, 148], [188, 150], [198, 150]),
}

const figure: FigureSpec = {
  view: 'side',
  keyframes: [back, forward],
  arrows: [[{ p: [90, 86], q: [52, 80], bend: 8 }]],
  labels: ['Rock forward over the hands', 'Rock back, palms flat'],
  breath: ['in', 'out'],
  alt: 'On hands and knees with the palms flat, seen from the side; breathing in, the body rocks forward until the shoulders pass over the hands; breathing out, it rocks back.',
}

const WALL = 40
const standing: Pose = {
  head: [84, 46],
  sh: [96, 66],
  hip: [124, 108],
  N: limbs([70, 66], [46, 66], [138, 129], [152, 150], [162, 151]),
  F: limbs([72, 64], [48, 64], [140, 129], [156, 150], [166, 151]),
}
const leaning: Pose = {
  head: [72, 52],
  sh: [86, 70],
  hip: [118, 110],
  N: limbs([68, 80], [46, 66], [134, 130], [152, 150], [162, 151]),
  F: limbs([70, 78], [48, 64], [136, 130], [156, 150], [166, 151]),
}

const wallFigure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [standing, leaning],
  arrows: [[{ p: [110, 28], q: [92, 32], bend: 0 }]],
  labels: ['Lean in, palms flat on the wall', 'Push back to straight arms'],
  breath: ['in', 'out'],
  nose: 'left',
  alt: 'Standing an arm’s length from a wall with the palms flat on it at shoulder height, seen from the side; breathing in, the body leans toward the wall; breathing out, it pushes back to straight arms.',
}

const steps = [
  'Come onto your hands and knees, hands under your shoulders, palms flat and fingers spread.',
  'Breathe in and rock forward until your shoulders pass over your hands.',
  'Breathe out and rock back toward your heels, keeping your palms flat.',
  'Move gently; rock only as far as the stretch feels comfortable.',
]

export const wristWarmUp: Exercise = {
  id: 'wrist-warm-up',
  name: 'Wrist warm-up',
  technique: 'mobility',
  worksAreas: ['wrists', 'arms'],
  loadsAreas: ['wrists'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['warmup'],
  position: 'kneeling',
  intensity: 'gentle',
  tags: [],
  batch: 8,
  caution:
    'Skip it if your wrists hurt with weight on them. Lean less, or do the easier version at a wall.',
  standard: {
    dose: { kind: 'reps', reps: 10, range: [8, 15], sets: 1, perSide: false },
    steps,
    cues: ['Palms flat', 'Slow and gentle', 'Easy pressure'],
    breathing: 'Breathe in as you rock forward, out as you rock back.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 12], sets: 1, perSide: false },
    steps: [
      'Stand an arm’s length from a wall and place your palms flat on it at shoulder height (the edge of a counter works too).',
      'Breathe in and lean in toward the wall, keeping your palms flat.',
      'Breathe out and push back to straight arms.',
    ],
    cues: ['Palms flat', 'Small lean', 'Easy pressure'],
    breathing: 'Breathe in as you lean in, out as you push back.',
    figure: wallFigure,
    secondsPerRep: 4,
    position: 'standing',
    equipment: ['wall'],
  },
}
