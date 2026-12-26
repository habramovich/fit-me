import { SIDE_STANDING, limbs, withLimbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Hip flexors and side body for long sitting. Side view, facing left: front foot planted, back knee
// on the mat. Breathing in, the hips ease forward and the back-leg arm reaches up; breathing out,
// both come back. It moves with the breath, unlike the held Low lunge.
const tall: Pose = {
  head: [118, 40],
  sh: [120, 62],
  hip: [120, 112],
  N: limbs([108, 87], [98, 108], [84, 112], [82, 150], [70, 151]),
  F: limbs([124, 91], [124, 118], [148, 147], [190, 150], [198, 150]),
}
const reach: Pose = {
  head: [109, 47],
  sh: [112, 69],
  hip: [112, 119],
  N: limbs([100, 94], [90, 114], [78, 118], [82, 150], [70, 151]),
  F: limbs([129, 46], [137, 22], [148, 147], [190, 150], [198, 150]),
}
const figure: FigureSpec = {
  view: 'side',
  keyframes: [tall, reach],
  arrows: [
    [
      { p: [140, 108], q: [122, 126], bend: 4 },
      { p: [152, 74], q: [158, 30], bend: 10 },
    ],
  ],
  labels: ['Ease the hips forward and reach up', 'Come back and lower the arm'],
  breath: ['in', 'out'],
  alt: 'Kneeling lunge seen from the side, front foot planted and back knee on the mat; breathing in, the hips ease forward and the arm on the back-leg side reaches up; breathing out, both return.',
}

const paused: FigureSpec = { ...figure, holdShare: 0.5 }

// Standing version: a long split stance, no mat.
const split: Pose = withPose(SIDE_STANDING, {
  hip: [106, 100],
  N: limbs([96, 74], [96, 96], [94, 126], [88, 150], [76, 151]),
  F: limbs([104, 76], [102, 101], [124, 126], [142, 150], [152, 151]),
})
const splitReach: Pose = withPose(split, {
  hip: [101, 104],
  sh: [100, 52],
  head: [97, 29],
  N: withLimbs(split.N, { kn: [88, 128] }),
  F: limbs([119, 34], [132, 11], [122, 128], [142, 150], [152, 151]),
})
const standing: FigureSpec = {
  view: 'side',
  keyframes: [split, splitReach],
  arrows: [
    [
      { p: [124, 92], q: [106, 108], bend: 4 },
      { p: [142, 58], q: [150, 18], bend: 10 },
    ],
  ],
  labels: ['Tuck, hips forward, reach up', 'Release and lower the arm'],
  breath: ['in', 'out'],
  alt: 'Standing in a long split stance seen from the side; breathing in, the tailbone tucks, the hips move forward and the arm on the back-leg side reaches up; breathing out, both return.',
}

const steps = [
  'Kneel on your right knee with your left foot flat in front, knee over ankle.',
  'Breathe in, tuck your tailbone, ease your hips forward and reach your right arm up.',
  'Breathe out and come back, lowering the arm. Keep moving with your breath.',
  'Finish the reps, then switch sides.',
]

export const kneelingHipReach: Exercise = {
  id: 'kneeling-hip-reach',
  name: 'Kneeling hip stretch with a reach',
  technique: 'mobility',
  worksAreas: ['hips', 'quads', 'lowerBack'],
  loadsAreas: ['knees'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['warmup', 'main', 'cooldown'],
  position: 'kneeling',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Pad under the back knee. Tuck your tailbone rather than leaning forward, and lower the arm if your lower back arches.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 1, perSide: true },
    steps,
    cues: ['Tailbone tucks', 'Reach up, not back', 'Move with the breath'],
    breathing: 'Breathe in as you ease forward and reach, out as you come back.',
    figure,
    secondsPerRep: 6,
  },
  easier: {
    dose: { kind: 'reps', reps: 5, range: [4, 8], sets: 1, perSide: true },
    steps: [
      'Stand in a long split stance, left foot in front, right heel lifted.',
      'Breathe in, tuck your tailbone, move your hips forward and reach your right arm up.',
      'Breathe out and come back, lowering the arm.',
      'Finish the reps, then switch sides. Hold a chair or desk if you like.',
    ],
    cues: ['Long stance', 'Tuck the tailbone', 'Move with the breath'],
    breathing: 'Breathe in as you reach, out as you come back.',
    figure: standing,
    secondsPerRep: 6,
    position: 'standing',
    equipment: ['none'],
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 1, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Pause at the top for one full breath, reaching a little taller.',
      'Breathe out and come back. Finish the reps, then switch sides.',
    ],
    cues: ['Pause at the top', 'Reach taller', 'Tailbone tucks'],
    breathing: 'Breathe in as you reach, take one breath there, then breathe out to come back.',
    figure: paused,
    secondsPerRep: 10,
  },
}
