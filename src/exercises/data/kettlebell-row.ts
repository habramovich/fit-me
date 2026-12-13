import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Back strength, one arm at a time. Side view facing right, hinged forward with one hand on a chair
// seat for support. The other hand holds a kettlebell: pull the elbow back, then lower.
const CHAIR: [number, number] = [128, 117]
const bell = { hand: 'N', hang: 'down' } as const

const hanging: Pose = {
  head: [122, 56],
  sh: [100, 66],
  hip: [60, 92],
  N: limbs([97, 94], [96, 120], [56, 122], [50, 150], [62, 151]),
  F: limbs([118, 90], [134, 113], [62, 122], [56, 150], [68, 151]),
}
const pulled: Pose = {
  ...hanging,
  N: limbs([74, 76], [78, 100], [56, 122], [50, 150], [62, 151]),
}
const halfway: Pose = {
  ...hanging,
  N: limbs([86, 82], [88, 108], [56, 122], [50, 150], [62, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { chair: CHAIR, bell },
  keyframes: [hanging, pulled],
  arrows: [[{ p: [104, 124], q: [80, 100], bend: 10 }]],
  labels: ['Pull the elbow back toward your hip', 'Lower the bell with control'],
  breath: ['out', 'in'],
  alt: 'Hinged forward with one hand on a chair seat and a kettlebell hanging from the other hand, seen from the side; breathing out, the elbow pulls back and the bell rises to the hip; breathing in, the bell lowers.',
}

const shortFigure: FigureSpec = {
  ...figure,
  keyframes: [hanging, halfway],
  arrows: [[{ p: [104, 124], q: [90, 108], bend: 6 }]],
  alt: 'Hinged forward with one hand on a chair seat and a kettlebell hanging from the other hand, seen from the side; breathing out, the elbow pulls back part of the way; breathing in, the bell lowers.',
}

const steps = [
  'Stand beside a sturdy chair. Hinge forward from the hips with a flat back and rest one hand on the seat. Hold the kettlebell in the other hand, arm hanging. Choose a weight you can lift with good form.',
  'Breathe out and pull your elbow back toward your hip, squeezing your shoulder blade toward your spine.',
  'Breathe in and lower the bell slowly until your arm is straight.',
  'Finish your reps, then switch sides.',
]

export const kettlebellRow: Exercise = {
  id: 'kettlebell-row',
  name: 'Kettlebell row',
  technique: 'strength',
  worksAreas: ['upperBack', 'arms', 'shoulders'],
  loadsAreas: ['lowerBack', 'shoulders'],
  equipment: ['kettlebell', 'chair'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 12], sets: 2, perSide: true },
    steps,
    cues: ['Flat back', 'Elbow to the hip', 'Lower slowly'],
    breathing: 'Breathe out as you pull, in as you lower.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps: [
      steps[0],
      'Breathe out and pull your elbow back part of the way, with a lighter bell.',
      steps[2],
      steps[3],
    ],
    cues: ['Lighter bell', 'Short pull', 'Flat back'],
    breathing: 'Breathe out as you pull, in as you lower.',
    figure: shortFigure,
    secondsPerRep: 5,
  },
}
