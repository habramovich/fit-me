import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Strength and bone loading for the back of the body. Side view facing left, a kettlebell held in
// both hands. Push the hips back to lower it toward the shins with a flat back, then drive the
// hips forward to stand. Easier: a shallower hinge (bell raised on a step).
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([94, 76], [88, 102], [102, 126], [100, 150], [88, 151]),
  F: limbs([98, 75], [92, 101], [106, 126], [105, 150], [93, 151]),
}
const hinged: Pose = {
  head: [59, 52],
  sh: [81, 62],
  hip: [124, 92],
  N: limbs([81, 90], [82, 118], [116, 122], [104, 150], [92, 151]),
  F: limbs([85, 89], [86, 117], [120, 122], [109, 150], [97, 151]),
}
const shallow: Pose = {
  head: [74, 35],
  sh: [88, 54],
  hip: [116, 94],
  N: limbs([87, 82], [86, 110], [110, 124], [104, 150], [92, 151]),
  F: limbs([91, 81], [90, 109], [114, 124], [109, 150], [97, 151]),
}

const bell = { hand: 'both', hang: 'down' } as const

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
  labels: ['Push the hips back and lower the bell', 'Drive the hips forward to stand tall'],
  breath: ['in', 'out'],
  alt: 'Standing and holding a kettlebell in both hands in front of the thighs, seen from the side; breathing in, the hips push back and the back stays flat as the bell lowers toward the shins; breathing out, the hips drive forward and the body stands tall.',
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
  alt: 'Standing and holding a kettlebell in both hands, seen from the side; breathing in, the hips push back a little and the bell lowers part of the way; breathing out, the hips drive forward and the body stands tall.',
}

const steps = [
  'Stand with your feet hip-width apart, the kettlebell on the floor between your feet. Choose a weight you can lift with good form.',
  'Breathe in, push your hips back and bend your knees a little, keeping your back flat, and take the handle with both hands.',
  'Breathe out and drive your hips forward to stand tall, squeezing your glutes at the top.',
  'Push your hips back again to lower the bell to the floor under control.',
]

// Harder (016): the suitcase deadlift, the bell in one hand at the side.
const suitcaseBell = { hand: 'N', hang: 'down' } as const
const suitcaseStanding: Pose = {
  ...standing,
  N: limbs([101, 76], [101, 100], [102, 126], [100, 150], [88, 151]),
  F: limbs([104, 75], [104, 99], [106, 126], [105, 150], [93, 151]),
}
const suitcaseDown: Pose = {
  head: [70, 50],
  sh: [86, 66],
  hip: [118, 106],
  N: limbs([86, 92], [86, 116], [98, 124], [100, 150], [88, 151]),
  F: limbs([90, 91], [91, 115], [102, 124], [105, 150], [93, 151]),
}
const suitcaseFigure: FigureSpec = {
  view: 'side',
  props: { bell: suitcaseBell },
  keyframes: [suitcaseStanding, suitcaseDown],
  arrows: [
    [
      { p: [112, 84], q: [134, 92], bend: 0 },
      { p: [66, 100], q: [66, 124], bend: 0 },
    ],
  ],
  labels: ['Push the hips back and lower the bell at your side', 'Stand tall, shoulders level'],
  breath: ['in', 'out'],
  alt: 'Standing with a kettlebell hanging in one hand at the side, seen from the side; breathing in, the hips push back and the knees bend as the bell lowers beside the foot, back flat; breathing out, the body stands tall with the shoulders level.',
}

export const kettlebellDeadlift: Exercise = {
  id: 'kettlebell-deadlift',
  name: 'Kettlebell deadlift',
  technique: 'strength',
  worksAreas: ['glutes', 'hamstrings', 'lowerBack', 'core'],
  loadsAreas: ['lowerBack'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 8,
  caution:
    'Keep your back flat and hinge from the hips, with a light bell. Stop if your lower back, not your hips, does the work.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 12], sets: 2, perSide: false },
    steps,
    cues: ['Hips back, back flat', 'Push the floor away', 'Stand tall, squeeze the glutes'],
    breathing: 'Breathe in as you hinge down, out as you stand.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps: [
      'Raise the kettlebell on a sturdy step or a stack of books so you don’t have to bend as far.',
      'Breathe in, push your hips back with a flat back and take the handle with both hands.',
      steps[2],
      'Push your hips back again to put the bell down under control.',
    ],
    cues: ['Bell raised', 'Hips back, back flat', 'Stand tall'],
    breathing: 'Breathe in as you hinge down, out as you stand.',
    figure: shallowFigure,
    secondsPerRep: 5,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps: [
      'Stand with the kettlebell on the floor beside one foot.',
      'Breathe in, push your hips back and bend your knees, back flat, and take the handle in the hand on that side.',
      'Breathe out and stand tall, keeping your shoulders level: don’t lean toward the bell.',
      'Lower it back beside your foot under control. Finish your reps, then switch sides.',
    ],
    cues: ['Shoulders level', 'Hips back, back flat', 'Stand tall'],
    breathing: 'Breathe in as you lower, out as you stand.',
    figure: suitcaseFigure,
    secondsPerRep: 5,
  },
}
