import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// The upper back and the sides of the trunk, and a gentle opening of the shoulders. Side view, lying
// on the back with the head to the left and the knees bent; both hands hold one kettlebell by the
// horns above the chest, then lower it back beside the head with long arms, and return.
const bell = { hand: 'both', hang: 'arm' } as const
const lying = {
  head: [64, 138] as [number, number],
  sh: [88, 137] as [number, number],
  hip: [148, 137] as [number, number],
}
const kneesN = [
  [172, 110],
  [186, 148],
  [198, 151],
] as [number, number][]
const kneesF = [
  [168, 111],
  [182, 148],
  [194, 151],
] as [number, number][]
const pose = (n: [number, number][], f: [number, number][]): Pose => ({
  ...lying,
  N: limbs(n[0], n[1], kneesN[0], kneesN[1], kneesN[2]),
  F: limbs(f[0], f[1], kneesF[0], kneesF[1], kneesF[2]),
})

const up = pose(
  [
    [89, 112],
    [89, 86],
  ],
  [
    [87, 112],
    [88, 86],
  ],
)
const back = pose(
  [
    [62, 131],
    [38, 127],
  ],
  [
    [62, 133],
    [38, 130],
  ],
)
const halfBack = pose(
  [
    [70, 119],
    [53, 102],
  ],
  [
    [69, 120],
    [52, 104],
  ],
)

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [up, back],
  arrows: [[{ p: [82, 74], q: [24, 116], bend: 16 }]],
  labels: ['Lower the bell back beside your head', 'Bring it back over your chest'],
  breath: ['in', 'out'],
  alt: 'Lying on the back with knees bent, both hands holding a kettlebell by the horns above the chest, seen from the side; breathing in, the long arms lower the bell back beside the head; breathing out, they bring it back over the chest.',
}

const smallFigure: FigureSpec = {
  ...figure,
  keyframes: [up, halfBack],
  arrows: [[{ p: [82, 74], q: [48, 94], bend: 8 }]],
  labels: ['Lower the bell back over your forehead', 'Bring it back over your chest'],
  alt: 'Lying on the back with knees bent, both hands holding a kettlebell above the chest, seen from the side; breathing in, the arms lower the bell back until it is above the forehead; breathing out, they bring it back over the chest.',
}

const steps = [
  'Lie on your back on the mat, knees bent and feet flat. Hold the kettlebell by the horns with both hands, arms straight above your chest.',
  'Breathe in and lower the bell back beside your head, arms long and elbows soft.',
  'Go only as far as your ribs stay down on the mat.',
  'Breathe out and bring the bell back over your chest.',
]

export const kettlebellPullover: Exercise = {
  id: 'kettlebell-pullover',
  name: 'Kettlebell pullover',
  technique: 'strength',
  worksAreas: ['upperBack', 'shoulders', 'chest', 'core'],
  loadsAreas: ['shoulders'],
  equipment: ['kettlebell', 'mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution:
    'Use a light bell and a firm grip on the horns. Stop where your ribs start to lift off the mat.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps,
    cues: ['Ribs down', 'Long arms', 'Firm grip'],
    breathing: 'Breathe in as the bell goes back, out as it returns.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps: [
      steps[0],
      'Breathe in and lower the bell back only until it is above your forehead.',
      'Breathe out and bring it back over your chest.',
    ],
    cues: ['Small range', 'Ribs down', 'Firm grip'],
    breathing: 'Breathe in as the bell goes back, out as it returns.',
    figure: smallFigure,
    secondsPerRep: 5,
  },
}
