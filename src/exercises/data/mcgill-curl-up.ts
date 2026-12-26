import { limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Core endurance without bending the lower back. Side view, lying on the back: one knee bent, the
// other leg long, hands under the lower back; head and shoulders lift only a little (drawn a touch
// bigger than real so it can be seen).
const down: Pose = {
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 138],
  N: limbs([84, 148], [106, 146], [166, 144], [210, 146], [214, 136]),
  F: limbs([82, 146], [104, 144], [148, 102], [164, 146], [182, 148]),
}
const curled = withPose(down, { head: [44, 118], sh: [65, 128], ctrl: [95, 138] })
const headOnly = withPose(down, { head: [42, 126] })

const figure: FigureSpec = {
  view: 'side',
  keyframes: [down, curled],
  arrows: [[{ p: [22, 134], q: [26, 106], bend: -5 }]],
  labels: ['Lift head and shoulders a little and hold', 'Lower with control'],
  breath: ['out', 'in'],
  nose: 'up',
  holdShare: 0.6,
  alt: 'Lying on the back with one knee bent, the other leg straight and the hands under the lower back; the head and shoulders lift a little off the mat, hold, and lower.',
}

const headFigure: FigureSpec = {
  ...figure,
  keyframes: [down, headOnly],
  labels: ['Lift just your head and hold', 'Lower with control'],
  alt: 'Lying on the back with one knee bent, the other leg straight and the hands under the lower back; only the head lifts a little off the mat, holds, and lowers.',
}

const steps = [
  'Lie on your back, one knee bent with the foot flat, the other leg straight.',
  'Slide your hands under your lower back to keep its natural curve.',
  'Lift your head and shoulders just off the mat, neck long, and hold while you breathe.',
  'Lower with control. Swap legs halfway.',
]

export const mcgillCurlUp: Exercise = {
  id: 'mcgill-curl-up',
  name: 'McGill curl-up',
  technique: 'strength',
  worksAreas: ['core', 'lowerBack'],
  loadsAreas: ['neck'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 12,
  caution: 'Lift only a little, with your neck long. Stop if pain spreads into your leg.',
  standard: {
    dose: { kind: 'reps', reps: 4, range: [3, 6], sets: 1, perSide: true },
    steps,
    cues: ['Lower back stays still', 'Neck long', 'Keep breathing'],
    breathing: 'Breathe out as you lift, then keep breathing while you hold.',
    figure,
    secondsPerRep: 10,
  },
  easier: {
    dose: { kind: 'reps', reps: 4, range: [3, 6], sets: 1, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Lift just your head off the mat, shoulders staying down, and hold briefly.',
      steps[3],
    ],
    cues: ['Head only', 'Lower back stays still', 'Keep breathing'],
    breathing: 'Breathe out as you lift, then breathe normally.',
    figure: headFigure,
    secondsPerRep: 6,
  },
  harder: {
    dose: { kind: 'reps', reps: 5, range: [4, 8], sets: 1, perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Lift your head and shoulders just off the mat and hold for several slow breaths.',
      steps[3],
    ],
    cues: ['Longer holds', 'Lower back stays still', 'Keep breathing'],
    breathing: 'Breathe out as you lift, then take slow breaths through the hold.',
    figure,
    secondsPerRep: 14,
  },
}
