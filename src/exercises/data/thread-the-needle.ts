import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Upper-back turning stretch. Side view, facing left: from hands and knees, one arm slides along
// the mat under the chest and that shoulder and the head rest down. The threading arm points away
// from the viewer, so it is drawn short.
const allFours: Pose = {
  head: [50, 80],
  sh: [76, 90],
  hip: [150, 90],
  N: limbs([76, 120], [76, 148], [150, 148], [194, 150], [204, 150]),
  F: limbs([82, 120], [82, 148], [144, 148], [188, 150], [198, 150]),
}
const threaded: Pose = {
  head: [62, 139],
  sh: [84, 132],
  hip: [150, 96],
  ctrl: [112, 104],
  N: limbs([98, 146], [112, 148], [150, 148], [194, 150], [204, 150]),
  F: limbs([64, 116], [44, 146], [144, 148], [188, 150], [198, 150]),
}
const figure: FigureSpec = {
  view: 'side',
  keyframes: [allFours, threaded],
  arrows: [[{ p: [86, 116], q: [120, 138], bend: -6 }]],
  labels: ['Slide one arm under, lower the shoulder', 'Come back to hands and knees'],
  nose: 'left',
  alt: 'On hands and knees, seen from the side; one arm slides along the mat under the chest until that shoulder and the side of the head rest down, turning the upper back, while the other hand stays planted.',
}

const partway: Pose = {
  head: [54, 108],
  sh: [80, 110],
  hip: [150, 92],
  N: limbs([86, 134], [100, 148], [150, 148], [194, 150], [204, 150]),
  F: limbs([66, 130], [68, 148], [144, 148], [188, 150], [198, 150]),
}
const small: FigureSpec = {
  ...figure,
  keyframes: [allFours, partway],
  arrows: [[{ p: [90, 122], q: [116, 140], bend: -4 }]],
  alt: 'On hands and knees, seen from the side; one arm slides a little way under the chest while the shoulders stay fairly high.',
}

const reaching: Pose = {
  ...threaded,
  F: limbs([56, 142], [28, 147], [144, 148], [188, 150], [198, 150]),
}
const long: FigureSpec = {
  ...figure,
  keyframes: [allFours, reaching],
  arrows: [
    [
      { p: [86, 116], q: [120, 138], bend: -6 },
      { p: [50, 124], q: [20, 138], bend: -4 },
    ],
  ],
  alt: 'On hands and knees, seen from the side; one arm slides under the chest until the shoulder and head rest down, and the other arm reaches long along the mat past the head.',
}

const steps = [
  'Start on hands and knees, hands under shoulders, knees under hips.',
  'Breathe out and slide your left arm under your chest, palm up.',
  'Rest your left shoulder and the side of your head on the mat, hips staying over your knees.',
  'Hold and breathe into your upper back, then press up and switch sides.',
]

export const threadTheNeedle: Exercise = {
  id: 'thread-the-needle',
  name: 'Thread the needle',
  technique: 'stretching',
  worksAreas: ['upperBack', 'shoulders', 'neck'],
  loadsAreas: ['neck', 'shoulders'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main', 'cooldown'],
  position: 'kneeling',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Pad your knees. Turn only as far as feels easy, and keep your weight off your head and neck.',
  standard: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps,
    cues: ['Hips over knees', 'Shoulder rests down', 'Breathe into the back'],
    breathing: 'Breathe out as you thread the arm through; slow breaths while you rest there.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      steps[0],
      'Breathe out and slide your left arm only a little way under your chest.',
      'Keep your shoulders high and your head off the mat.',
      'Hold and breathe, then switch sides.',
    ],
    cues: ['Small slide', 'Press into the other hand', 'Easy turn'],
    breathing: 'Slow breaths; turn a little more on a breath out only if it is easy.',
    figure: small,
  },
  harder: {
    dose: { kind: 'time', seconds: 45, range: [30, 60], perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Reach your right arm long on the mat past your head and hold. Switch sides.',
    ],
    cues: ['Top arm long', 'Hips over knees', 'Breathe into the back'],
    breathing: 'Long breaths into the upper back.',
    figure: long,
  },
}
