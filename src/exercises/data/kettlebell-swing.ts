import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Strength and heart rate. Side view facing left, a kettlebell in both hands. Hinge at the hips,
// then drive the hips forward so the bell swings up to chest height; the arms stay loose and the
// hips do the work. Easier: small hikes, the bell only rising to waist height.
const bell = { hand: 'both', hang: 'down' } as const
const hike: Pose = {
  head: [60, 56],
  sh: [82, 66],
  hip: [124, 94],
  N: limbs([98, 86], [112, 106], [116, 124], [104, 150], [92, 151]),
  F: limbs([102, 85], [116, 105], [120, 124], [109, 150], [97, 151]),
}
const top: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([76, 52], [52, 56], [102, 126], [100, 150], [88, 151]),
  F: limbs([80, 52], [56, 55], [106, 126], [105, 150], [93, 151]),
}
const waist: Pose = {
  head: [78, 42],
  sh: [92, 58],
  hip: [112, 98],
  N: limbs([86, 80], [78, 98], [108, 124], [102, 150], [90, 151]),
  F: limbs([90, 79], [82, 97], [112, 124], [107, 150], [95, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [hike, top],
  arrows: [
    [
      { p: [132, 76], q: [112, 70], bend: -8 },
      { p: [100, 126], q: [60, 84], bend: -16 },
    ],
  ],
  labels: ['Snap the hips forward and let the bell swing up', 'Let it fall and hinge back'],
  breath: ['out', 'in'],
  alt: 'Hinged at the hips with a kettlebell held in both hands between the legs, seen from the side; breathing out, the hips snap forward and the bell swings up to chest height; breathing in, it falls back between the legs as the hips hinge back.',
}

const easierFigure: FigureSpec = {
  ...figure,
  keyframes: [hike, waist],
  arrows: [[{ p: [100, 118], q: [70, 96], bend: -10 }]],
  labels: ['Stand up and let the bell rise to your waist', 'Let it fall and hinge back'],
  alt: 'Hinged at the hips with a kettlebell held in both hands between the legs, seen from the side; breathing out, the hips drive forward and the bell rises to waist height; breathing in, it falls back as the hips hinge back.',
}

const steps = [
  'Stand with your feet a little wider than your hips, the kettlebell on the floor a step in front of you. Hinge, take the handle with both hands and hike the bell back between your legs. Choose a weight you can swing with good form.',
  'Breathe out and snap your hips forward, standing tall; the bell swings up to chest height. Your arms stay loose.',
  'Breathe in and let the bell fall back between your legs as you hinge, then repeat.',
  'Never lift with your back or arms; the hips do the work.',
]

// Harder (016): the one-arm swing; the free arm hangs by the side.
const oneArmBell = { hand: 'N', hang: 'down' } as const
const oneArmHike: Pose = {
  ...hike,
  F: limbs([86, 90], [90, 114], [120, 124], [109, 150], [97, 151]),
}
const oneArmTop: Pose = {
  ...top,
  F: limbs([104, 75], [106, 99], [106, 126], [105, 150], [93, 151]),
}
const oneArmFigure: FigureSpec = {
  ...figure,
  props: { bell: oneArmBell },
  keyframes: [oneArmHike, oneArmTop],
  alt: 'Hinged at the hips with a kettlebell held in one hand between the legs, seen from the side; breathing out, the hips snap forward and the bell swings up to chest height; breathing in, it falls back between the legs as the hips hinge back.',
}

export const kettlebellSwing: Exercise = {
  id: 'kettlebell-swing',
  name: 'Kettlebell swing',
  technique: 'strength',
  worksAreas: ['glutes', 'hamstrings', 'core', 'heart'],
  loadsAreas: ['lowerBack', 'shoulders'],
  equipment: ['kettlebell'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  caution:
    'Learn the deadlift first. Stop if your lower back, not your hips, does the work; swing lower or use the easier version.',
  pace: 'flowing',
  standard: {
    dose: { kind: 'reps', reps: 10, range: [8, 15], sets: 2, perSide: false },
    steps,
    cues: ['Hips snap, arms loose', 'Flat back', 'Stand tall at the top'],
    breathing: 'Breathe out as you swing up, in as the bell falls.',
    figure,
    secondsPerRep: 3,
  },
  easier: {
    dose: { kind: 'reps', reps: 10, range: [8, 12], sets: 2, perSide: false },
    steps: [
      steps[0],
      'Breathe out and drive your hips forward so the bell rises only to your waist.',
      steps[2],
      steps[3],
    ],
    cues: ['Small hikes', 'Hips do the work', 'Flat back'],
    breathing: 'Breathe out as you rise, in as the bell falls.',
    figure: easierFigure,
    secondsPerRep: 3,
  },
  harder: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps: [
      'Stand with your feet a little wider than your hips, the kettlebell on the floor a step in front of you. Hinge and take the handle with one hand.',
      'Hike the bell back between your legs, then breathe out and snap your hips forward; the bell swings up to chest height.',
      'Breathe in and let it fall back as you hinge. Keep your shoulders level and don’t let the bell twist you.',
      'Finish your reps, then switch hands.',
    ],
    cues: ['Hips snap', 'Shoulders level', 'Arm loose'],
    breathing: 'Breathe out as you swing up, in as the bell falls.',
    figure: oneArmFigure,
    secondsPerRep: 3,
  },
}
