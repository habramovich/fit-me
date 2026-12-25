import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga balance, front view. From a bent standing leg with a hand on a block, the other leg lifts out
// level and the body levels too, the lower arm straight down to the block. The wall behind is in the
// steps, not the drawing. Harder: a lower block and the top arm straight up.
type Pts = [number, number][]
const pose = (
  head: Point,
  sh: Point,
  hip: Point,
  nArm: Pts,
  fArm: Pts,
  nLeg: Pts,
  fLeg: Pts,
): Pose => ({
  head,
  sh,
  hip,
  N: limbs(nArm[0], nArm[1], nLeg[0], nLeg[1], nLeg[2]),
  F: limbs(fArm[0], fArm[1], fLeg[0], fLeg[1], fLeg[2]),
})

const startLeg: Pts = [
  [94, 120],
  [106, 150],
  [94, 151],
]
const startBack: Pts = [
  [152, 124],
  [170, 146],
  [176, 151],
]
const standLeg: Pts = [
  [118, 118],
  [116, 150],
  [104, 151],
]
const liftLeg: Pts = [
  [166, 84],
  [196, 82],
  [198, 70],
]
const hipArm: Pts = [
  [106, 60],
  [126, 80],
]
const upArm: Pts = [
  [95, 57],
  [95, 31],
]

const start = (hand: Pts, top: Pts) =>
  pose([66, 74], [84, 88], [122, 100], hand, top, startLeg, startBack)
const level = (hand: Pts, top: Pts) =>
  pose([58, 75], [80, 80], [128, 86], hand, top, standLeg, liftLeg)

const tallHand: Pts = [
  [65, 102],
  [65, 124],
]
const lowHand: Pts = [
  [65, 108],
  [65, 133],
]
const arrows: FigureSpec['arrows'] = [
  [
    { p: [176, 136], q: [198, 104], bend: 10 },
    { p: [108, 54], q: [70, 62], bend: -8 },
  ],
]
const figure: FigureSpec = {
  view: 'front',
  props: { blocks: [{ x: 65, size: 'tall' }] },
  keyframes: [start(tallHand, hipArm), level(tallHand, hipArm)],
  arrows,
  labels: ['Lift the back leg and level your body', 'Lower the leg'],
  alt: 'Standing on one leg with one hand on a tall block, seen from the front; the other leg lifts out level while the body levels, the top hand on the hip.',
}
const harderFigure: FigureSpec = {
  view: 'front',
  props: { blocks: [{ x: 65, size: 'medium' }] },
  keyframes: [start(lowHand, upArm), level(lowHand, upArm)],
  arrows,
  labels: ['Lift the leg and reach the top arm up', 'Lower the leg'],
  alt: 'Standing on one leg with one hand on a block, seen from the front; the other leg lifts out level and the top arm reaches straight up.',
}

const steps = [
  'Stand with your back near a wall and a block in front of your left foot.',
  'Bend your left knee and rest your left hand on the block.',
  'Shift onto your left foot and lift your right leg until it is level, hips stacked.',
  'Look down, then lower the leg and switch sides.',
]

export const halfMoon: Exercise = {
  id: 'half-moon',
  name: 'Half moon',
  technique: 'yoga',
  worksAreas: ['hips', 'glutes', 'hamstrings', 'ankles', 'core'],
  loadsAreas: ['ankles'],
  equipment: ['block', 'wall'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['balance'],
  batch: 10,
  caution: 'Learn it with your back against a wall. Look down at the floor to keep your balance.',
  standard: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: true },
    steps,
    cues: ['Hand under the shoulder', 'Lifted leg level', 'Soft standing knee'],
    breathing: 'Breathe out as you lift; slow breaths while you balance.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 10, range: [5, 15], perSide: true },
    steps: [
      'Stand with your back touching a wall, a tall block in front of your left foot.',
      'Bend your left knee and rest your left hand on the block.',
      'Lift your right leg as high as is comfortable, the wall holding you.',
      'Keep your right hand on your hip, then lower and switch sides.',
    ],
    cues: ['Lean on the wall', 'Hand on the hip', 'Look down'],
    breathing: 'Slow breaths while you balance.',
    figure,
  },
  harder: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      'Stand with your back near a wall, a block on its medium height in front of your left foot.',
      'Bend your left knee, rest your left hand on the block and lift your right leg level.',
      'Reach your right arm straight up toward the ceiling.',
      'Hold, then lower the arm and leg and switch sides.',
    ],
    cues: ['Top arm up', 'Chest open', 'Lifted leg level'],
    breathing: 'Slow, steady breaths while you balance.',
    figure: harderFigure,
  },
}
