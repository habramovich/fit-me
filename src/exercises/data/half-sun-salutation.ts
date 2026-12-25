import { SIDE_STANDING, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, side view facing left, four key poses: arms overhead, fold, half lift, fold. Easier: knees
// bent and hands on the thighs. Harder: the same, slower, with a held half lift.
const overhead: Pose = withPose(SIDE_STANDING, {
  head: [94, 28],
  N: limbs([104, 28], [100, 6], [100, 126], [100, 150], [88, 151]),
  F: limbs([108, 27], [104, 5], [105, 126], [105, 150], [93, 151]),
})
const folded: Pose = {
  head: [58, 126],
  sh: [72, 112],
  hip: [112, 100],
  ctrl: [94, 98],
  N: limbs([72, 136], [76, 150], [96, 122], [100, 150], [88, 151]),
  F: limbs([76, 135], [82, 149], [100, 123], [105, 150], [93, 151]),
}
const halfLift: Pose = {
  head: [50, 88],
  sh: [72, 92],
  hip: [120, 98],
  N: limbs([76, 114], [90, 130], [102, 124], [100, 150], [88, 151]),
  F: limbs([80, 112], [94, 128], [106, 123], [105, 150], [93, 151]),
}
const softFold: Pose = {
  head: [60, 106],
  sh: [80, 98],
  hip: [118, 108],
  ctrl: [96, 96],
  N: limbs([80, 122], [98, 118], [94, 126], [100, 150], [88, 151]),
  F: limbs([84, 120], [102, 116], [98, 127], [105, 150], [93, 151]),
}
const softLift: Pose = {
  head: [60, 72],
  sh: [78, 80],
  hip: [116, 104],
  N: limbs([86, 104], [100, 116], [96, 126], [100, 150], [88, 151]),
  F: limbs([90, 102], [104, 114], [100, 127], [105, 150], [93, 151]),
}

const arrows: FigureSpec['arrows'] = [
  [{ p: [120, 14], q: [56, 88], bend: -24 }],
  [{ p: [40, 126], q: [32, 96], bend: 8 }],
  [{ p: [32, 94], q: [42, 124], bend: 8 }],
  [{ p: [50, 110], q: [78, 16], bend: 20 }],
]
const figure: FigureSpec = {
  view: 'side',
  keyframes: [overhead, folded, halfLift, folded],
  arrows,
  labels: ['Fold forward', 'Lift halfway, back flat', 'Fold again', 'Rise, arms overhead'],
  breath: ['out', 'in', 'out', 'in'],
  alt: 'Standing seen from the side; breathing out, the body folds forward from the overhead reach; breathing in, it lifts halfway with a flat back; breathing out, it folds again; breathing in, it rises with the arms overhead.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [overhead, softFold, softLift, softFold],
  arrows,
  labels: ['Bend the knees and fold', 'Lift halfway', 'Fold again', 'Rise, arms overhead'],
  breath: ['out', 'in', 'out', 'in'],
  alt: 'Standing seen from the side; with the knees bent, the body folds forward, lifts halfway with the hands on the thighs, folds again and rises with the arms overhead.',
}

const steps = [
  'Stand tall with your feet hip-width apart and reach your arms overhead.',
  'Breathe out and fold forward from your hips, knees soft.',
  'Breathe in and lift halfway, back flat, hands on your shins.',
  'Breathe out and fold again.',
  'Breathe in and rise slowly, sweeping your arms overhead.',
]

export const halfSunSalutation: Exercise = {
  id: 'half-sun-salutation',
  name: 'Half sun salutation',
  technique: 'yoga',
  worksAreas: ['hamstrings', 'upperBack', 'shoulders', 'lowerBack'],
  loadsAreas: ['lowerBack'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'standing',
  intensity: 'gentle',
  tags: ['breathing'],
  batch: 10,
  caution: 'Rise slowly, head last. Pause standing if you feel light-headed.',
  standard: {
    dose: { kind: 'reps', reps: 5, range: [3, 8], sets: 1, perSide: false },
    steps,
    cues: ['Move with the breath', 'Soft knees', 'Back long in the lift'],
    breathing: 'Breathe out as you fold, in as you lift and rise.',
    figure,
    secondsPerRep: 12,
  },
  easier: {
    dose: { kind: 'reps', reps: 4, range: [3, 6], sets: 1, perSide: false },
    steps: [
      steps[0],
      'Breathe out, bend your knees and fold forward, hands on your thighs.',
      'Breathe in and lift halfway, hands on your thighs.',
      'Breathe out and fold again, then breathe in and rise slowly.',
    ],
    cues: ['Knees bent', 'Hands on thighs', 'Rise slowly'],
    breathing: 'Breathe out as you fold, in as you lift and rise.',
    figure: easierFigure,
    secondsPerRep: 12,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 1, perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Breathe in and lift halfway, back flat, and hold for one full breath.',
      steps[3],
      steps[4],
    ],
    cues: ['Slow it down', 'Hold the half lift', 'Back long'],
    breathing: 'Breathe out as you fold, in as you lift, and hold the half lift for a full breath.',
    figure,
    secondsPerRep: 16,
  },
}
