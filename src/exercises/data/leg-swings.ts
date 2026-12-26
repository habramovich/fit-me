import { SIDE_STANDING, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Hip swings holding a wall. Side view, facing left toward the wall, the far hand on it: the near
// leg swings a little forward and further back while the body stays upright.
const WALL = 40

const swing = (kn: Point, an: Point, to: Point, wr: Point = [46, 54]): Pose =>
  withPose(SIDE_STANDING, {
    N: limbs(SIDE_STANDING.N.el, SIDE_STANDING.N.wr, kn, an, to),
    F: limbs([73, 57], wr, SIDE_STANDING.F.kn, SIDE_STANDING.F.an, SIDE_STANDING.F.to),
  })

const figureOf = (front: Pose, back: Pose, alt: string): FigureSpec => ({
  view: 'side',
  props: { wall: WALL },
  keyframes: [front, back],
  arrows: [[{ p: [122, 112], q: [148, 134], bend: -8 }]],
  labels: ['Swing the leg back', 'Swing it forward'],
  breath: ['in', 'out'],
  alt,
})

const figure = figureOf(
  swing([91, 124], [81, 145], [70, 143]),
  swing([117, 121], [134, 138], [141, 147]),
  'Standing facing a wall with a hand on it, seen from the side; one leg swings a little forward and then further back while the body stays upright.',
)
const small = figureOf(
  swing([95, 125], [89, 148], [77, 148]),
  swing([111, 124], [121, 145], [127, 151]),
  'Standing facing a wall with a hand on it, seen from the side; one leg makes small swings forward and back while the body stays upright.',
)
const big = figureOf(
  swing([87, 121], [73, 138], [62, 134], [48, 55]),
  swing([121, 118], [141, 131], [148, 140], [48, 55]),
  'Standing facing a wall with the fingertips on it, seen from the side; one leg makes big controlled swings forward and back while the body stays upright.',
)

const steps = [
  'Face a wall at arm’s length and put one hand on it.',
  'Stand tall on one leg and swing the other leg forward and back.',
  'Let the swing come from the hip; your body stays upright.',
  'Finish the swings, then change legs.',
]

export const legSwings: Exercise = {
  id: 'leg-swings',
  name: 'Leg swings',
  technique: 'mobility',
  worksAreas: ['hips', 'hamstrings', 'glutes'],
  loadsAreas: ['hips'],
  equipment: ['wall'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  pace: 'flowing',
  batch: 12,
  caution:
    'Hold the wall and keep the swing controlled, not flung. Make it smaller if your hip or back complains.',
  standard: {
    dose: { kind: 'reps', reps: 10, range: [8, 15], sets: 1, perSide: true },
    steps,
    cues: ['Stand tall', 'Swing from the hip', 'Stay controlled'],
    breathing: 'Breathe easily; in as the leg swings back, out as it comes forward.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: true },
    steps: [steps[0], 'Swing the other leg a little way forward and back.', steps[3]],
    cues: ['Small swings', 'Stand tall', 'Easy pace'],
    breathing: 'Breathe easily.',
    figure: small,
    secondsPerRep: 4,
  },
  harder: {
    dose: { kind: 'reps', reps: 12, range: [10, 15], sets: 1, perSide: true },
    steps: [
      'Face a wall at arm’s length and rest only your fingertips on it.',
      'Swing one leg forward and back, a little bigger each time.',
      steps[2],
      steps[3],
    ],
    cues: ['Fingertips only', 'Bigger swings', 'Body upright'],
    breathing: 'Breathe easily with the swing.',
    figure: big,
    secondsPerRep: 4,
  },
}
