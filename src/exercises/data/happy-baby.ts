import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Restful yoga, side view, lying on the back. From knees to chest, the thighs open beside the ribs
// with the shins upright and the hands on the feet. Easier: hands behind the thighs. Harder: legs
// straighter.
const pose = (el: Point, wr: Point, kn: Point, an: Point, to: Point): Pose => ({
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: limbs(el, wr, kn, an, to),
  F: limbs(
    [el[0] + 4, el[1] - 2],
    [wr[0] + 4, wr[1] - 2],
    [kn[0] + 6, kn[1] - 2],
    [an[0] + 6, an[1] - 2],
    [to[0] + 6, to[1] - 2],
  ),
})
const hugged = pose([90, 118], [112, 100], [100, 104], [136, 96], [146, 88])
const onFeet = pose([80, 112], [99, 90], [95, 115], [99, 82], [111, 79])
const behind = pose([86, 132], [106, 116], [96, 112], [128, 92], [138, 84])
const straighter = pose([70, 109], [82, 80], [96, 108], [77, 73], [87, 66])

const arrows: FigureSpec['arrows'] = [[{ p: [138, 78], q: [118, 58], bend: 6 }]]
const make = (top: Pose, label: string, alt: string): FigureSpec => ({
  view: 'side',
  keyframes: [hugged, top],
  arrows,
  labels: [label, 'Draw your knees back to your chest'],
  nose: 'up',
  alt,
})
const figure = make(
  onFeet,
  'Take hold of your feet, knees wide',
  'Lying on the back seen from the side; the knees open beside the ribs with the shins upright and the hands holding the feet.',
)
const easierFigure = make(
  behind,
  'Hold behind your thighs, knees wide',
  'Lying on the back seen from the side; the knees open beside the ribs with the hands holding behind the thighs.',
)
const harderFigure = make(
  straighter,
  'Hold your feet and ease the legs straighter',
  'Lying on the back seen from the side; holding the feet, the legs ease straighter beside the body.',
)

const steps = [
  'Lie on your back and draw your knees toward your chest.',
  'Open your knees wider than your ribs and point the soles of your feet up.',
  'Hold the outer edges of your feet and draw your knees down toward the floor.',
  'Stay and breathe, rocking gently if you like, then lower your feet.',
]
const breathing = 'Slow breaths; let your lower back settle into the mat on each breath out.'

export const happyBaby: Exercise = {
  id: 'happy-baby',
  name: 'Happy baby',
  technique: 'yoga',
  worksAreas: ['hips', 'lowerBack', 'hamstrings'],
  loadsAreas: [],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution: 'Keep your head down on the mat. Hold your shins instead if your feet are out of reach.',
  standard: {
    dose: { kind: 'time', seconds: 45, range: [30, 120], perSide: false },
    steps,
    cues: ['Shins upright', 'Lower back down', 'Rock gently if you like'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 45, range: [30, 90], perSide: false },
    steps: [
      steps[0],
      'Open your knees wider than your ribs.',
      'Hold behind your thighs and draw your knees down toward the floor.',
      steps[3],
    ],
    cues: ['Hands behind thighs', 'Head down', 'Breathe'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 60, range: [45, 120], perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Hold your feet and ease your legs straighter, only as far as your back stays down.',
      steps[3],
    ],
    cues: ['Legs longer', 'Lower back down', 'Slow breaths'],
    breathing,
    figure: harderFigure,
  },
}
