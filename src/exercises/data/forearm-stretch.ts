import { SIDE_STANDING, limbs, withLimbs, withPose } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Forearm and wrist stretch both ways. Side view, facing left: the near arm long in front, fingers
// up and then down, while the far hand draws them toward the body.
const hands = (el: Point, wr: Point, fi: Point, farEl: Point, farWr: Point): Pose =>
  withPose(SIDE_STANDING, {
    N: { ...withLimbs(SIDE_STANDING.N, { el, wr }), fi },
    F: limbs(farEl, farWr, SIDE_STANDING.F.kn, SIDE_STANDING.F.an, SIDE_STANDING.F.to),
  })

const up = hands([74, 52], [50, 53], [49, 40], [76, 68], [52, 45])
const down = hands([74, 52], [50, 53], [49, 66], [78, 73], [52, 62])

const figure: FigureSpec = {
  view: 'side',
  keyframes: [up, down],
  arrows: [[{ p: [38, 41], q: [38, 65], bend: 9 }]],
  labels: ['Point the fingers down and draw them in', 'Point the fingers up and draw them back'],
  holdShare: 0.8,
  alt: 'Standing with one arm held straight out in front, seen from the side; the other hand draws the fingers back while they point up, then draws them in while they point down.',
}

const bentUp = hands([94, 76], [68, 70], [67, 57], [90, 76], [70, 62])
const bentDown = hands([94, 76], [68, 70], [67, 83], [92, 79], [70, 79])
const bent: FigureSpec = {
  ...figure,
  keyframes: [bentUp, bentDown],
  arrows: [[{ p: [56, 58], q: [56, 82], bend: 9 }]],
  alt: 'Standing with one elbow bent at the side and the forearm forward, seen from the side; the other hand draws the fingers back while they point up, then in while they point down.',
}

const steps = [
  'Stand or sit tall and hold one arm straight out in front of you.',
  'Point your fingers up and, with your other hand, draw them gently back toward you.',
  'Then point your fingers down and draw the back of your hand toward you.',
  'Stay in each, breathing slowly. Finish both, then change arms.',
]
const breathing = 'Breathe slowly; let the arm relax a little more on each breath out.'

export const forearmStretch: Exercise = {
  id: 'forearm-stretch',
  name: 'Forearm stretch',
  technique: 'stretching',
  worksAreas: ['wrists', 'arms'],
  loadsAreas: ['wrists'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['warmup', 'main', 'cooldown'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution: 'Pull gently. Ease off if you feel tingling or pain in your wrist or elbow.',
  standard: {
    dose: { kind: 'reps', reps: 2, range: [1, 3], sets: 1, perSide: true },
    steps,
    cues: ['Arm long', 'Draw gently', 'Shoulders relaxed'],
    breathing,
    figure,
    secondsPerRep: 30,
  },
  easier: {
    dose: { kind: 'reps', reps: 2, range: [1, 3], sets: 1, perSide: true },
    steps: [
      'Sit or stand tall, one elbow bent at your side, forearm forward.',
      steps[1],
      steps[2],
      steps[3],
    ],
    cues: ['Elbow bent', 'Very gentle', 'Shoulders relaxed'],
    breathing,
    figure: bent,
    secondsPerRep: 20,
  },
  harder: {
    dose: { kind: 'reps', reps: 2, range: [2, 3], sets: 1, perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Stay longer in each, drawing the fingers only as far as feels easy. Then change arms.',
    ],
    cues: ['Longer in each', 'Arm long', 'Draw gently'],
    breathing,
    figure,
    secondsPerRep: 40,
  },
}
