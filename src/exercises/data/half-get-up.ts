import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// The first half of the Turkish get-up: shoulder stability and the whole trunk. Side view, lying on
// the back with the head to the left, the near knee bent and the far leg straight. The near hand
// holds a kettlebell straight up, the arm vertical throughout. Roll up onto the far elbow, then onto
// the far hand, and lower back down. Easier: to the elbow only.
const bell = { hand: 'N', hang: 'arm' } as const
const hip: [number, number] = [148, 137]
const legN = [
  [172, 110],
  [186, 148],
  [198, 151],
] as [number, number][]
const legF = [
  [190, 140],
  [228, 142],
  [234, 134],
] as [number, number][]
const pose = (
  head: [number, number],
  sh: [number, number],
  n: [number, number][],
  f: [number, number][],
): Pose => ({
  head,
  sh,
  hip,
  N: limbs(n[0], n[1], legN[0], legN[1], legN[2]),
  F: limbs(f[0], f[1], legF[0], legF[1], legF[2]),
})

const lying = pose(
  [64, 138],
  [88, 137],
  [
    [88, 112],
    [88, 86],
  ],
  [
    [110, 146],
    [132, 148],
  ],
)
const onElbow = pose(
  [70, 108],
  [92, 116],
  [
    [92, 91],
    [92, 65],
  ],
  [
    [100, 147],
    [122, 148],
  ],
)
const onHand = pose(
  [89, 79],
  [105, 95],
  [
    [105, 70],
    [105, 44],
  ],
  [
    [112, 121],
    [118, 147],
  ],
)

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [lying, onElbow, onHand],
  arrows: [
    [{ p: [42, 128], q: [50, 98], bend: 6 }],
    [{ p: [52, 92], q: [66, 66], bend: 6 }],
    [{ p: [66, 58], q: [36, 126], bend: -14 }],
  ],
  labels: ['Roll up onto your elbow', 'Press up onto your hand', 'Lower back down to the floor'],
  breath: ['out', 'out', 'in'],
  alt: 'Lying on the back with one knee bent and a kettlebell held straight up in that hand, seen from the side; the body rolls up onto the other elbow, then onto that hand, the bell arm vertical throughout, and lowers back down.',
}

const elbowFigure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [lying, onElbow],
  arrows: [[{ p: [42, 128], q: [50, 98], bend: 6 }]],
  labels: ['Roll up onto your elbow', 'Lower back down to the floor'],
  breath: ['out', 'in'],
  alt: 'Lying on the back with one knee bent and a kettlebell held straight up in that hand, seen from the side; breathing out, the body rolls up onto the other elbow with the bell arm vertical; breathing in, it lowers back down.',
}

export const halfGetUp: Exercise = {
  id: 'half-get-up',
  name: 'Half get-up',
  technique: 'strength',
  worksAreas: ['shoulders', 'core', 'arms'],
  loadsAreas: ['shoulders', 'wrists'],
  equipment: ['kettlebell', 'mat'],
  level: 'intermediate',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution:
    'Practise first with a shoe balanced on your fist. Wrist straight, arm vertical, eyes on the bell.',
  standard: {
    dose: { kind: 'reps', reps: 3, range: [2, 5], sets: 2, perSide: true },
    steps: [
      'Lie on your back holding the kettlebell straight up in one hand, arm locked. Bend the knee on that side, foot flat; the other leg and arm rest on the mat out to the side.',
      'Keep your eyes on the bell. Breathe out and roll up onto the other elbow, pushing through the bent leg’s foot.',
      'Breathe out again and press up from the elbow onto that hand, arm straight.',
      'Breathe in and lower back down the same way. Do all the reps, then change sides.',
    ],
    cues: ['Eyes on the bell', 'Bell arm vertical', 'Straight wrist'],
    breathing: 'Breathe out as you rise to the elbow and to the hand, in as you lower.',
    figure,
    secondsPerRep: 8,
  },
  easier: {
    dose: { kind: 'reps', reps: 3, range: [2, 5], sets: 2, perSide: true },
    steps: [
      'Lie on your back holding the kettlebell straight up in one hand, arm locked, the knee on that side bent.',
      'Keep your eyes on the bell. Breathe out and roll up onto the other elbow.',
      'Breathe in and lower back down. Do all the reps, then change sides.',
    ],
    cues: ['Eyes on the bell', 'Bell arm vertical', 'Straight wrist'],
    breathing: 'Breathe out as you rise to the elbow, in as you lower.',
    figure: elbowFigure,
    secondsPerRep: 6,
  },
}
