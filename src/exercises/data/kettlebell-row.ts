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

// Harder (016): a bent-over row without the chair, the free hand resting on the thigh.
const bentHanging: Pose = {
  head: [66, 48],
  sh: [84, 60],
  hip: [120, 94],
  N: limbs([84, 86], [84, 110], [110, 122], [104, 150], [92, 151]),
  F: limbs([100, 84], [114, 108], [114, 122], [109, 150], [97, 151]),
}
const bentPulled: Pose = {
  ...bentHanging,
  N: limbs([106, 74], [102, 96], [110, 122], [104, 150], [92, 151]),
}
const bentFigure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [bentHanging, bentPulled],
  arrows: [[{ p: [74, 116], q: [96, 94], bend: 10 }]],
  labels: ['Pull the elbow back toward your hip', 'Lower the bell with control'],
  breath: ['out', 'in'],
  alt: 'Standing hinged forward with a flat back and soft knees, one hand resting on the thigh and a kettlebell hanging from the other hand, seen from the side; breathing out, the elbow pulls back and the bell rises to the hip; breathing in, the bell lowers.',
}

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
  caution:
    'Keep your back flat and the bell close to your body. Use a lighter bell if your lower back or shoulder complains.',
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
  harder: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    equipment: ['kettlebell'],
    caution: 'Without the chair your lower back works harder: keep it flat, and stop if it aches.',
    steps: [
      'Stand with your feet hip-width apart, the kettlebell beside one foot. Bend your knees a little and hinge forward from the hips with a flat back.',
      'Rest your free hand on your thigh and take the bell in the other hand, arm hanging.',
      'Breathe out and pull your elbow back toward your hip; breathe in and lower the bell slowly.',
      'Finish your reps, then switch sides.',
    ],
    cues: ['Flat back', 'Hand on the thigh', 'Elbow to the hip'],
    breathing: 'Breathe out as you pull, in as you lower.',
    figure: bentFigure,
    secondsPerRep: 5,
  },
}
