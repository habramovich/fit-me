import { SIDE_STANDING, limbs, withPose } from '../build'
import type { Arrow, Exercise, FigureSpec, Pose } from '../types'

// Yoga balance, side view facing left, the far hand on a wall. Holding the near foot behind, the
// body tips toward the wall as the foot lifts back and up. Easier: almost upright, foot low.
// Harder: lean further, fingertips on the wall.
const WALL = 56
const farOnWall = limbs([76, 62], [60, 60], [105, 124], [105, 150], [93, 151])
const hold: Pose = withPose(SIDE_STANDING, {
  N: limbs([112, 74], [124, 96], [106, 128], [126, 106], [134, 98]),
  F: farOnWall,
})
const lifted: Pose = {
  head: [82, 32],
  sh: [90, 54],
  hip: [108, 98],
  N: limbs([114, 70], [136, 84], [134, 110], [138, 84], [144, 74]),
  F: limbs([76, 64], [60, 60], [105, 124], [105, 150], [93, 151]),
}
const small: Pose = {
  head: [94, 28],
  sh: [98, 50],
  hip: [103, 99],
  N: limbs([116, 72], [130, 108], [112, 126], [132, 114], [140, 108]),
  F: limbs([80, 64], [60, 66], [105, 126], [105, 150], [93, 151]),
}
const far: Pose = {
  head: [72, 42],
  sh: [88, 60],
  hip: [116, 96],
  N: limbs([118, 62], [150, 72], [142, 100], [156, 74], [160, 62]),
  F: limbs([74, 62], [60, 58], [112, 124], [108, 150], [96, 151]),
}

const arrows: Arrow[][] = [
  [
    { p: [134, 122], q: [152, 92], bend: 8 },
    { p: [96, 14], q: [72, 26], bend: -6 },
  ],
]
const figure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [hold, lifted],
  arrows,
  labels: ['Press the foot back and tip forward', 'Stand tall again'],
  alt: 'Standing on one leg with a hand on a wall, seen from the side; the other foot is held behind and presses back and up as the body tips forward.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [hold, small],
  arrows: [[{ p: [128, 134], q: [148, 118], bend: 8 }]],
  labels: ['Press the foot back a little', 'Stand tall again'],
  alt: 'Standing on one leg with a hand on a wall, seen from the side; the other foot is held low behind and presses back a little, the body almost upright.',
}
const harderFigure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [hold, far],
  arrows,
  labels: ['Lean further, fingertips on the wall', 'Stand tall again'],
  alt: 'Standing on one leg with fingertips on a wall, seen from the side; the body leans well forward while the held foot presses high behind.',
}

const steps = [
  'Stand beside a wall or chair and rest your left hand on it.',
  'Bend your right knee and hold your right ankle behind you.',
  'Press your foot back into your hand and tip your body forward a little.',
  'Hold, then lower the foot and switch sides.',
]

export const dancerPose: Exercise = {
  id: 'dancer-pose',
  name: 'Dancer pose',
  technique: 'yoga',
  worksAreas: ['quads', 'hips', 'chest', 'ankles'],
  loadsAreas: ['knees', 'lowerBack'],
  equipment: ['wall'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['balance'],
  batch: 10,
  caution: 'Keep a wall close and don’t force the back bend. Skip it if your bent knee hurts.',
  standard: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: true },
    steps,
    cues: ['Press foot into hand', 'Standing knee soft', 'Chest lifted'],
    breathing: 'Breathe in as you lift; slow breaths while you balance.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Keep your body almost upright and press your foot back just a little.',
      'Hold, then lower the foot and switch sides.',
    ],
    cues: ['Stay upright', 'Small press', 'Hand on the wall'],
    breathing: 'Slow breaths while you balance.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      'Stand beside a wall, only your fingertips touching it.',
      steps[1],
      'Press your foot back and high as you lean your chest further forward.',
      'Hold, then lower the foot slowly and switch sides.',
    ],
    cues: ['Fingertips only', 'Foot high', 'Eyes on one point'],
    breathing: 'Slow, steady breaths while you balance.',
    figure: harderFigure,
  },
}
