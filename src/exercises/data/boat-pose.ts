import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Core, side view facing left, sitting. Lean back with a long back and lift the feet until the shins
// are level, arms reaching forward. Easier: toes on the mat, hands behind the thighs. Harder: legs
// straight, making a V.
const pose = (
  head: Point,
  sh: Point,
  hip: Point,
  el: Point,
  wr: Point,
  kn: Point,
  an: Point,
): Pose => ({
  head,
  sh,
  hip,
  N: limbs(el, wr, kn, an, [an[0] - 6, an[1] - 9]),
  F: limbs(
    [el[0] + 4, el[1] - 2],
    [wr[0] + 4, wr[1] - 2],
    [kn[0] + 4, kn[1] - 2],
    [an[0] + 4, an[1] - 2],
    [an[0] - 2, an[1] - 11],
  ),
})
const sitting: Pose = {
  head: [134, 66],
  sh: [138, 90],
  hip: [140, 138],
  N: limbs([116, 104], [96, 108], [106, 112], [84, 148], [72, 150]),
  F: limbs([120, 102], [100, 106], [110, 110], [88, 146], [76, 148]),
}
const toesDown: Pose = {
  head: [166, 74],
  sh: [158, 96],
  hip: [140, 138],
  N: limbs([136, 116], [116, 120], [104, 110], [84, 148], [72, 150]),
  F: limbs([140, 114], [120, 118], [108, 108], [88, 146], [76, 148]),
}
const level = pose([175, 78], [164, 98], [140, 138], [140, 104], [116, 104], [106, 112], [66, 112])
const straight = pose(
  [175, 78],
  [164, 98],
  [140, 138],
  [140, 102],
  [116, 100],
  [108, 108],
  [80, 80],
)

const make = (top: Pose, label: string, alt: string): FigureSpec => ({
  view: 'side',
  keyframes: [sitting, top],
  arrows: [
    [
      { p: [152, 60], q: [186, 66], bend: -8 },
      { p: [66, 140], q: [56, 112], bend: 8 },
    ],
  ],
  labels: [label, 'Sit back up'],
  alt,
})
const figure = make(
  level,
  'Lean back and lift the shins level',
  'Sitting with knees bent seen from the side; the body leans back with a long back as the feet lift until the shins are level, arms reaching forward.',
)
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [sitting, toesDown],
  arrows: [[{ p: [152, 60], q: [186, 66], bend: -8 }]],
  labels: ['Lean back, hands behind the thighs', 'Sit back up'],
  alt: 'Sitting seen from the side; the body leans back a little with the hands behind the thighs and the toes resting on the mat.',
}
const harderFigure = make(
  straight,
  'Lean back and straighten the legs',
  'Sitting seen from the side; the body leans back as the legs straighten up into a V shape, arms reaching forward.',
)

const steps = [
  'Sit with your knees bent and your feet on the mat.',
  'Lean back with a long back, chest lifted.',
  'Lift your feet until your shins are level and reach your arms forward.',
  'Hold, then lower your feet and sit up.',
]

export const boatPose: Exercise = {
  id: 'boat-pose',
  name: 'Boat pose',
  technique: 'yoga',
  worksAreas: ['core', 'hips'],
  loadsAreas: ['lowerBack'],
  equipment: ['mat'],
  level: 'intermediate',
  phases: ['main'],
  position: 'seated',
  intensity: 'moderate',
  tags: [],
  batch: 10,
  caution: 'Keep your back long, not rounded. Skip it if your lower back hurts.',
  standard: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: false },
    steps,
    cues: ['Chest lifted', 'Long back', 'Shins level'],
    breathing: 'Breathe out as you lift; keep breathing while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 10, range: [5, 15], perSide: false },
    steps: [
      steps[0],
      'Hold the backs of your thighs and lean back a little with a long back.',
      'Keep your toes resting on the mat.',
      'Hold, then sit up.',
    ],
    cues: ['Hands behind thighs', 'Toes stay down', 'Chest lifted'],
    breathing: 'Keep breathing while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    steps: [
      steps[0],
      'Lean back with a long back and lift your feet.',
      'Straighten your legs into a V shape and reach your arms forward.',
      'Hold, then lower with control.',
    ],
    cues: ['Legs long', 'Chest high', 'Lower with control'],
    breathing: 'Keep breathing while you hold.',
    figure: harderFigure,
  },
}
