import { limbs } from '../build'
import type { Exercise, FigureSpec, Limbs, Pose } from '../types'

// Restful yoga, side view, lying on the back with the hips by a wall on the right and the legs
// resting up it. Easier: calves on a chair seat. Harder: legs wide, so the near one slides lower.
const WALL = 190
const lying = (n: Limbs, f: Limbs): Pose => ({
  head: [88, 138],
  sh: [112, 137],
  hip: [170, 137],
  N: n,
  F: f,
})
const arm = (dx: number, dy: number) =>
  [
    [140 + dx, 145 + dy],
    [166 + dx, 148 + dy],
  ] as const
const [nEl, nWr] = arm(0, 0)
const [fEl, fWr] = arm(-2, -2)
const bent = lying(
  limbs([...nEl], [...nWr], [151, 100], [181, 120], [184, 108]),
  limbs([...fEl], [...fWr], [147, 100], [177, 118], [180, 106]),
)
const up = lying(
  limbs([...nEl], [...nWr], [178, 96], [181, 54], [169, 50]),
  limbs([...fEl], [...fWr], [174, 95], [177, 53], [165, 49]),
)
const wide = lying(
  limbs([...nEl], [...nWr], [176, 108], [182, 76], [171, 70]),
  limbs([...fEl], [...fWr], [174, 95], [177, 53], [165, 49]),
)

const figure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [bent, up],
  arrows: [[{ p: [146, 80], q: [162, 50], bend: 6 }]],
  labels: ['Stretch your legs up the wall', 'Bend the knees to come down'],
  nose: 'up',
  alt: 'Lying on the back seen from the side with the hips near a wall; the legs stretch up and rest against the wall.',
}
const harderFigure: FigureSpec = {
  view: 'side',
  props: { wall: WALL },
  keyframes: [bent, wide],
  arrows: [[{ p: [146, 80], q: [162, 50], bend: 6 }]],
  labels: ['Stretch up and let the legs open wide', 'Bring the legs together'],
  nose: 'up',
  alt: 'Lying on the back seen from the side with the legs resting up a wall and opened wide.',
}

// Calves on a chair seat: hips just in front of the chair.
const onFloor: Pose = {
  head: [66, 138],
  sh: [90, 137],
  hip: [148, 137],
  N: limbs([118, 145], [144, 148], [178, 108], [190, 146], [204, 148]),
  F: limbs([116, 143], [142, 146], [174, 108], [186, 146], [200, 148]),
}
const onChair: Pose = {
  ...onFloor,
  N: limbs(onFloor.N.el, onFloor.N.wr, [156, 96], [198, 97], [201, 85]),
  F: limbs(onFloor.F.el, onFloor.F.wr, [152, 95], [194, 96], [197, 84]),
}
const chairFigure: FigureSpec = {
  view: 'side',
  props: { chair: [164, 104] },
  keyframes: [onFloor, onChair],
  arrows: [[{ p: [134, 108], q: [146, 82], bend: 6 }]],
  labels: ['Rest your calves on the chair', 'Lower your feet to the floor'],
  nose: 'up',
  alt: 'Lying on the back seen from the side with the calves resting on a chair seat, knees over the hips.',
}

const steps = [
  'Sit sideways next to a wall, then lie back and swing your legs up it.',
  'Shuffle until your hips are comfortably close to the wall.',
  'Let your legs rest against the wall, arms by your sides.',
  'Stay and breathe, then bend your knees and roll to one side to come up.',
]
const breathing = 'Slow, easy breaths; let your legs feel heavy.'

export const legsUpTheWall: Exercise = {
  id: 'legs-up-the-wall',
  name: 'Legs up the wall',
  technique: 'yoga',
  worksAreas: ['hamstrings', 'calves', 'lowerBack'],
  loadsAreas: [],
  equipment: ['mat', 'wall'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution:
    'Bend your knees if your legs tingle. Skip it with glaucoma or uncontrolled high blood pressure.',
  standard: {
    dose: { kind: 'time', seconds: 90, range: [60, 300], perSide: false },
    steps,
    cues: ['Legs heavy', 'Shoulders soft', 'Jaw relaxed'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 90, range: [60, 300], perSide: false },
    equipment: ['mat', 'chair'],
    steps: [
      'Lie on your back in front of a sturdy chair.',
      'Lift your lower legs and rest your calves on the seat, knees over your hips.',
      'Let your arms rest by your sides.',
      'Stay and breathe, then lower your feet and roll to one side to come up.',
    ],
    cues: ['Calves on the seat', 'Legs heavy', 'Shoulders soft'],
    breathing,
    figure: chairFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 90, range: [60, 180], perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Let your legs slide apart into a wide V, only as far as is easy.',
      'Stay and breathe, then draw your legs together and roll to one side.',
    ],
    cues: ['Legs wide', 'Let gravity do it', 'Shoulders soft'],
    breathing,
    figure: harderFigure,
  },
}
