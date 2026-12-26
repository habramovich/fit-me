import { SIDE_STANDING, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Yoga with a strap, side view facing left. The near arm reaches up and over to behind the neck,
// the far arm behind the lower back, and a strap runs between the hands. Easier: hands far apart.
// Harder: hands almost meeting.
const down = withPose(SIDE_STANDING, {
  N: limbs([101, 76], [103, 101], [100, 126], [100, 150], [88, 151]),
  F: limbs([106, 75], [109, 99], [105, 126], [105, 150], [93, 151]),
})
const clasp = (nEl: Point, nWr: Point, fEl: Point, fWr: Point): Pose =>
  withPose(SIDE_STANDING, {
    N: limbs(nEl, nWr, [100, 126], [100, 150], [88, 151]),
    F: limbs(fEl, fWr, [105, 126], [105, 150], [93, 151]),
  })
const apart = clasp([107, 22], [122, 36], [119, 76], [121, 100])
const closer = clasp([109, 23], [122, 46], [120, 74], [121, 86])
const meeting = clasp([111, 25], [120, 56], [119, 76], [120, 70])

const arrows: FigureSpec['arrows'] = [
  [
    { p: [76, 70], q: [86, 20], bend: -10 },
    { p: [140, 112], q: [138, 86], bend: -6 },
  ],
]
const make = (top: Pose, alt: string): FigureSpec => ({
  view: 'side',
  props: { strap: { hands: 'both' } },
  keyframes: [down, top],
  arrows,
  labels: ['Reach up and behind for the strap', 'Lower both arms'],
  alt,
})
const figure = make(
  closer,
  'Standing seen from the side; one arm reaches up and bends so the hand drops behind the neck, the other reaches behind the lower back, a strap held between them.',
)
const easierFigure = make(
  apart,
  'Standing seen from the side; one hand behind the neck and the other low behind the back, far apart on a strap.',
)
const harderFigure = make(
  meeting,
  'Standing seen from the side; one hand behind the neck and the other behind the back, walked close together along a strap.',
)

const steps = [
  'Stand tall with a strap in your left hand.',
  'Reach your left arm up and bend the elbow so your hand drops behind your neck.',
  'Reach your right hand behind your lower back and take the other end of the strap.',
  'Walk your hands a little toward each other. Hold, then switch sides.',
]
const breathing = 'Slow breaths into your chest and shoulders.'

export const cowFaceArms: Exercise = {
  id: 'cow-face-arms',
  name: 'Cow-face arms',
  technique: 'yoga',
  worksAreas: ['shoulders', 'chest', 'arms'],
  loadsAreas: ['shoulders'],
  equipment: ['strap'],
  level: 'beginner',
  phases: ['warmup', 'main', 'cooldown'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 11,
  caution: 'Your hands don’t need to meet. Skip it if one shoulder is sore.',
  standard: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps,
    cues: ['Ribs down', 'Head tall', 'Walk the hands gently'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Keep your hands far apart on the strap. Hold, then switch sides.',
    ],
    cues: ['Hands far apart', 'Head tall', 'Ease in'],
    breathing,
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 40, range: [30, 60], perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Walk your hands until they almost meet. Hold, then switch sides.',
    ],
    cues: ['Hands close', 'Elbow points up', 'Ribs down'],
    breathing,
    figure: harderFigure,
  },
}
