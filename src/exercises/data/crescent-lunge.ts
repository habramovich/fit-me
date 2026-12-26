import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, side view facing left. A long split stance, the front knee bent over the ankle and the back
// leg long with the heel up, the body upright. Easier: a shorter stance, hands on the hips.
// Harder: both arms overhead.
const split: Pose = {
  head: [116, 27],
  sh: [119, 50],
  hip: [120, 100],
  N: limbs([108, 76], [102, 100], [104, 124], [90, 149], [78, 151]),
  F: limbs([124, 75], [118, 98], [138, 124], [156, 146], [164, 151]),
}
const lunge: Pose = {
  head: [118, 41],
  sh: [121, 63],
  hip: [122, 112],
  N: limbs([108, 88], [99, 112], [90, 118], [88, 149], [76, 151]),
  F: limbs([124, 89], [112, 110], [146, 132], [168, 141], [172, 151]),
}
const figure: FigureSpec = {
  view: 'side',
  keyframes: [split, lunge],
  arrows: [[{ p: [144, 78], q: [144, 106], bend: 0 }]],
  labels: ['Bend the front knee and sink', 'Straighten the legs'],
  alt: 'Standing in a long split stance seen from the side; the front knee bends over the ankle and the hips sink, the back leg long with the heel up and the hands on the front thigh.',
}

const shortStand: Pose = {
  head: [113, 27],
  sh: [116, 50],
  hip: [116, 100],
  N: limbs([134, 74], [119, 94], [104, 124], [94, 150], [82, 151]),
  F: limbs([138, 72], [123, 92], [129, 124], [142, 147], [148, 151]),
}
const shortLunge: Pose = {
  head: [112, 35],
  sh: [115, 57],
  hip: [116, 106],
  N: limbs([134, 80], [119, 100], [97, 123], [94, 150], [82, 151]),
  F: limbs([138, 78], [123, 98], [132, 127], [146, 146], [150, 151]),
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [shortStand, shortLunge],
  arrows: [[{ p: [146, 76], q: [146, 96], bend: 0 }]],
  labels: ['Bend both knees a little, hands on hips', 'Straighten the legs'],
  alt: 'Standing in a short split stance seen from the side, hands on the hips; both knees bend a little and the hips sink, the body staying upright.',
}

const overhead: Pose = {
  head: [112, 43],
  sh: [121, 63],
  hip: [122, 112],
  N: limbs([120, 37], [115, 13], [90, 118], [88, 149], [76, 151]),
  F: limbs([124, 37], [119, 13], [146, 132], [168, 141], [172, 151]),
}
const harderFigure: FigureSpec = {
  view: 'side',
  keyframes: [split, overhead],
  arrows: [[{ p: [144, 78], q: [144, 106], bend: 0 }]],
  labels: ['Sink and reach the arms overhead', 'Straighten and lower the arms'],
  alt: 'Standing in a long split stance seen from the side; the front knee bends and the hips sink while both arms reach up overhead.',
}

const steps = [
  'Step your right foot far forward, back heel lifted.',
  'Bend your front knee until it is over your ankle; keep your back leg long.',
  'Lift your chest and rest your hands on your front thigh.',
  'Hold, then step back and switch legs.',
]

const withGear = {
  gear: 'block' as const,
  text: 'Rest your hands on two tall blocks beside your front foot. Balance is easier, so you can feel the stretch in the back hip for longer.',
}

export const crescentLunge: Exercise = {
  id: 'crescent-lunge',
  name: 'Crescent lunge',
  technique: 'yoga',
  worksAreas: ['quads', 'hips', 'glutes', 'core'],
  loadsAreas: ['knees'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 10,
  caution: 'Shorten your stance if your front knee aches. Hold a chair if your balance wobbles.',
  standard: {
    withGear,
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps,
    cues: ['Front knee over ankle', 'Back leg long', 'Chest up'],
    breathing: 'Breathe out as you sink; slow breaths while you hold.',
    figure,
  },
  easier: {
    withGear,
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: true },
    steps: [
      'Step your right foot a short way forward, back heel lifted, hands on your hips.',
      'Bend both knees a little and let your hips sink.',
      'Stay tall with your chest lifted.',
      'Hold, then step back and switch legs.',
    ],
    cues: ['Short stance', 'Hands on hips', 'Stay tall'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Reach both arms up overhead and keep your ribs down.',
      'Hold, then step back and switch legs.',
    ],
    cues: ['Arms by the ears', 'Ribs down', 'Back leg strong'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
