import { FRONT_STANDING, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Version } from '../types'

// Neck isometrics. Front view: the hand presses on the head and the neck presses back, so nothing
// moves. The head is at the same point in all four key poses; only the arms change place. The
// figure's right (N) is on the viewer's left.
const { N: downN, F: downF } = FRONT_STANDING

const forehead = withPose(FRONT_STANDING, {
  N: limbs([102, 39], [125, 22], downN.kn, downN.an, downN.to),
})
const behind = withPose(FRONT_STANDING, {
  N: limbs([90, 33], [113, 22], downN.kn, downN.an, downN.to),
  F: limbs([160, 33], [137, 22], downF.kn, downF.an, downF.to),
})
const rightSide = withPose(FRONT_STANDING, {
  N: limbs([87, 42], [113, 28], downN.kn, downN.an, downN.to),
})
const leftSide = withPose(FRONT_STANDING, {
  F: limbs([163, 42], [137, 28], downF.kn, downF.an, downF.to),
})

const figure: FigureSpec = {
  view: 'front',
  keyframes: [forehead, behind, rightSide, leftSide],
  arrows: [
    [{ p: [112, 4], q: [120, 15], bend: 0 }],
    [
      { p: [95, 8], q: [108, 17], bend: 0 },
      { p: [155, 8], q: [142, 17], bend: 0 },
    ],
    [{ p: [90, 20], q: [106, 26], bend: 0 }],
    [{ p: [160, 20], q: [144, 26], bend: 0 }],
  ],
  labels: [
    'Both hands behind your head, press',
    'Right hand on the right side, press',
    'Left hand on the left side, press',
    'Hand on your forehead, press',
  ],
  holdShare: 0.7,
  alt: 'Standing, seen from the front, pressing the head gently into the hands without moving it: a hand on the forehead, both hands behind the head, then a hand on each side in turn.',
}

const steps = [
  'Stand or sit tall, looking straight ahead, chin slightly in.',
  'Put your hand on your forehead. Press head and hand into each other without moving your head.',
  'Do the same with both hands behind your head.',
  'Then your right hand on the right side, and your left hand on the left side.',
  'Keep breathing and release slowly after each press. Four presses make one round.',
]
const breathing = 'Keep breathing through every press; do not hold your breath.'
const round = (reps: number, range: [number, number], secondsPerRep: number) =>
  ({
    dose: { kind: 'reps', reps, range, sets: 1, perSide: false, repsNote: 'rounds' },
    breathing,
    figure,
    secondsPerRep,
  }) satisfies Partial<Version>

export const neckPresses: Exercise = {
  id: 'neck-presses',
  name: 'Neck presses',
  technique: 'strength',
  worksAreas: ['neck', 'shoulders'],
  loadsAreas: ['neck'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Press gently, with about a third of your strength. Stop if you feel dizzy or your arms tingle.',
  standard: {
    ...round(3, [2, 4], 24),
    steps,
    cues: ['Head stays still', 'Gentle press', 'Shoulders down'],
  },
  easier: {
    ...round(2, [1, 3], 16),
    steps: [
      steps[0],
      'Press very lightly for a few seconds each way: forehead, back, right and left.',
      steps[4],
    ],
    cues: ['Light press', 'Short holds', 'Head stays still'],
  },
  harder: {
    ...round(3, [2, 5], 36),
    steps: [...steps.slice(0, 4), 'Hold each press for several slow breaths, then release slowly.'],
    cues: ['Longer presses', 'Head stays still', 'Keep breathing'],
  },
}
