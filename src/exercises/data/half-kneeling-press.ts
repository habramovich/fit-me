import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Shoulder strength with the lower back kept quiet. Side view facing left, kneeling on the near
// knee with the far foot forward. The near hand presses a kettlebell from the shoulder to straight
// overhead. Easier: press only to forehead height.
const bell = { hand: 'N', hang: 'down' } as const
const kneeling = {
  head: [112, 49] as [number, number],
  sh: [114, 72] as [number, number],
  hip: [116, 122] as [number, number],
}
const legs = {
  near: [
    [126, 148],
    [150, 146],
    [158, 151],
  ] as [number, number][],
  far: [
    [90, 122],
    [88, 150],
    [76, 151],
  ] as [number, number][],
}
const pose = (el: [number, number], wr: [number, number], head = kneeling.head): Pose => ({
  ...kneeling,
  head,
  N: limbs(el, wr, legs.near[0], legs.near[1], legs.near[2]),
  F: limbs([108, 96], [98, 116], legs.far[0], legs.far[1], legs.far[2]),
})
const rack = pose([106, 96], [108, 72])
const overhead = pose([117, 48], [117, 24], [96, 54])
const forehead = pose([108, 58], [112, 36], [100, 53])

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [rack, overhead],
  arrows: [[{ p: [72, 68], q: [72, 30], bend: 0 }]],
  labels: ['Press the bell straight up', 'Lower it back to your shoulder'],
  breath: ['out', 'in'],
  alt: 'Kneeling on one knee with the other foot forward, a kettlebell held at the shoulder on the side of the kneeling leg, seen from the side; breathing out, the arm presses the bell straight overhead; breathing in, it lowers back to the shoulder.',
}

const foreheadFigure: FigureSpec = {
  ...figure,
  keyframes: [rack, forehead],
  arrows: [[{ p: [72, 68], q: [72, 44], bend: 0 }]],
  labels: ['Press the bell up to forehead height', 'Lower it back to your shoulder'],
  alt: 'Kneeling on one knee with the other foot forward, a kettlebell held at the shoulder, seen from the side; breathing out, the arm presses the bell up to forehead height; breathing in, it lowers back to the shoulder.',
}

const steps = [
  'Kneel on one knee on the mat, the other foot flat in front. Hold the kettlebell at the shoulder on the side of the kneeling leg.',
  'Squeeze the glute of the kneeling leg and keep your ribs down, body tall.',
  'Breathe out and press the bell straight up until your arm is straight, the bell resting on the back of your forearm.',
  'Breathe in and lower it back to your shoulder. Do all the reps, then change sides.',
]

export const halfKneelingPress: Exercise = {
  id: 'half-kneeling-press',
  name: 'Half-kneeling press',
  technique: 'strength',
  worksAreas: ['shoulders', 'arms', 'core', 'upperBack'],
  loadsAreas: ['shoulders', 'knees'],
  equipment: ['kettlebell', 'mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'kneeling',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution:
    'Skip it if lifting your arm overhead hurts your shoulder. Ribs down, no back arch; pad under the knee.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps,
    cues: ['Ribs down', 'Squeeze the back glute', 'Straight wrist'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Breathe out and press the bell up only to forehead height.',
      steps[3],
    ],
    cues: ['To forehead height', 'Ribs down', 'Straight wrist'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure: foreheadFigure,
    secondsPerRep: 4,
  },
}
