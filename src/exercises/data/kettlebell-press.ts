import { limbs, seatedFigure } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Shoulder strength, one arm at a time. Side view facing left, a kettlebell held at the shoulder
// (rack) and pressed straight overhead. Easier: seated on a chair.
const bell = { hand: 'N', hang: 'down' } as const
const rack: Pose = {
  head: [91, 37],
  sh: [100, 58],
  hip: [102, 104],
  N: limbs([92, 82], [94, 58], [101, 128], [100, 150], [88, 151]),
  F: limbs([104, 84], [106, 106], [105, 128], [105, 150], [93, 151]),
}
const overhead: Pose = {
  ...rack,
  head: [82, 40],
  N: limbs([100, 36], [99, 12], [101, 128], [100, 150], [88, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [rack, overhead],
  arrows: [[{ p: [66, 54], q: [66, 20], bend: 0 }]],
  labels: ['Press the bell straight up', 'Lower it back to your shoulder'],
  breath: ['out', 'in'],
  alt: 'Standing with a kettlebell held at one shoulder, seen from the side; breathing out, the arm presses the bell straight overhead; breathing in, it lowers back to the shoulder.',
}

const seatedSpec = seatedFigure(
  figure,
  'Sitting tall on a chair with a kettlebell held at one shoulder, seen from the side; breathing out, the arm presses the bell straight overhead; breathing in, it lowers back to the shoulder.',
)
const seated: FigureSpec = { ...seatedSpec, props: { ...seatedSpec.props, bell } }

const steps = [
  'Stand tall with your feet hip-width apart. Hold the kettlebell at one shoulder, elbow in front of your ribs, wrist straight. Choose a weight you can lift with good form.',
  'Breathe out and press the bell straight up until your arm is straight beside your ear. Keep your ribs down; don’t lean back.',
  'Breathe in and lower the bell back to your shoulder under control.',
  'Finish your reps, then switch sides.',
]

// Harder (016): the same press with a slow, three-second lowering.
const slowFigure: FigureSpec = {
  ...figure,
  labels: ['Press the bell straight up', 'Lower it slowly, counting three'],
}

export const kettlebellPress: Exercise = {
  id: 'kettlebell-press',
  name: 'Kettlebell press',
  technique: 'strength',
  worksAreas: ['shoulders', 'arms', 'upperBack', 'core'],
  loadsAreas: ['shoulders'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  caution:
    'Skip it if lifting your arm overhead hurts your shoulder. Keep your ribs down; don’t arch your lower back.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 10], sets: 2, perSide: true },
    steps,
    cues: ['Ribs down, no lean', 'Straight wrist', 'Lower slowly'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 2, perSide: true },
    steps: [
      'Sit tall on a sturdy chair with your feet flat. Hold the kettlebell at one shoulder, elbow in front of your ribs.',
      steps[1],
      steps[2],
      steps[3],
    ],
    cues: ['Sit tall', 'Ribs down', 'Lower slowly'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure: seated,
    secondsPerRep: 5,
    position: 'seated',
    equipment: ['kettlebell', 'chair'],
  },
  harder: {
    dose: { kind: 'reps', reps: 5, range: [4, 6], sets: 2, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Breathe in and lower the bell back to your shoulder slowly, counting three.',
      steps[3],
    ],
    cues: ['Three seconds down', 'Ribs down', 'Straight wrist'],
    breathing: 'Breathe out as you press, in as you lower slowly.',
    figure: slowFigure,
    secondsPerRep: 6,
  },
}
