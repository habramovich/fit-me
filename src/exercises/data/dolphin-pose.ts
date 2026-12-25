import { limbs } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga, side view facing left. From the forearms and knees, lift the hips up and back into an
// upside-down V with the forearms on the mat. Easier: knees well bent. Harder: legs long.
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
  N: limbs(el, wr, kn, an, [an[0] - 12, an[1] + 3]),
  F: limbs(
    [el[0] + 4, el[1] - 2],
    [wr[0] + 4, wr[1] - 2],
    [kn[0] - 4, kn[1] - 2],
    [an[0] - 4, an[1] - 2],
    [an[0] - 16, an[1] + 1],
  ),
})
const onKnees: Pose = {
  head: [66, 126],
  sh: [92, 116],
  hip: [148, 108],
  N: limbs([90, 148], [62, 148], [150, 148], [192, 150], [202, 150]),
  F: limbs([94, 146], [66, 146], [144, 146], [188, 148], [198, 148]),
}
const bentUp = pose([86, 136], [102, 118], [140, 86], [96, 148], [68, 148], [130, 124], [164, 147])
const softUp = pose([86, 136], [102, 118], [138, 80], [96, 148], [68, 148], [145, 117], [168, 147])
const longUp = pose([86, 136], [102, 118], [136, 80], [96, 148], [68, 148], [154, 114], [174, 147])

const arrows: FigureSpec['arrows'] = [[{ p: [164, 90], q: [152, 56], bend: -8 }]]
const make = (top: Pose, label: string, alt: string): FigureSpec => ({
  view: 'side',
  keyframes: [onKnees, top],
  arrows,
  labels: [label, 'Lower the knees'],
  alt,
})
const figure = make(
  softUp,
  'Lift the hips up and back',
  'On the forearms and knees seen from the side; the hips lift up and back into an upside-down V with the forearms on the mat and the knees softly bent.',
)
const easierFigure = make(
  bentUp,
  'Lift the hips, knees well bent',
  'On the forearms and knees seen from the side; the hips lift a little with the knees well bent and the forearms on the mat.',
)
const harderFigure = make(
  longUp,
  'Lift the hips and straighten the legs',
  'On the forearms and knees seen from the side; the hips lift high with the legs long and the forearms on the mat.',
)

const steps = [
  'Kneel and rest your forearms on the mat, elbows under your shoulders.',
  'Tuck your toes and lift your hips up and back, knees softly bent.',
  'Press your forearms down and draw your shoulders away from your ears.',
  'Hold, then lower your knees.',
]

export const dolphinPose: Exercise = {
  id: 'dolphin-pose',
  name: 'Dolphin pose',
  technique: 'yoga',
  worksAreas: ['shoulders', 'upperBack', 'hamstrings', 'core'],
  loadsAreas: ['shoulders'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'kneeling',
  intensity: 'moderate',
  tags: [],
  batch: 10,
  caution:
    'Skip head-down poses if you have glaucoma or uncontrolled high blood pressure. Bend your knees if your shoulders feel tight.',
  standard: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    steps,
    cues: ['Forearms press down', 'Hips up and back', 'Shoulders away from ears'],
    breathing: 'Breathe out as you lift; slow breaths while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: false },
    steps: [
      steps[0],
      'Tuck your toes and lift your hips, keeping your knees well bent.',
      'Press your forearms down.',
      'Hold, then lower your knees.',
    ],
    cues: ['Knees well bent', 'Forearms press down', 'Short hold'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: false },
    steps: [
      steps[0],
      'Tuck your toes and lift your hips up and back.',
      'Straighten your legs as far as is comfortable, heels reaching down.',
      'Hold, then lower your knees.',
    ],
    cues: ['Legs long', 'Heels reach down', 'Long back'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
