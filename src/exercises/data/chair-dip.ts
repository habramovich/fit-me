import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Arm strength. Side view facing left with the back to a chair: hands on the front edge of the
// seat behind the body, hips off the seat. Bend the elbows to lower the hips, push back up.
const CHAIR: [number, number] = [96, 117]
const up: Pose = {
  head: [96, 30],
  sh: [100, 56],
  hip: [94, 106],
  N: limbs([102, 85], [104, 113], [54, 118], [22, 146], [10, 150]),
  F: limbs([106, 85], [108, 113], [58, 116], [26, 144], [14, 148]),
}
const down: Pose = {
  head: [97, 58],
  sh: [100, 84],
  hip: [90, 132],
  N: limbs([127, 97], [104, 113], [50, 128], [20, 150], [8, 151]),
  F: limbs([130, 97], [108, 113], [54, 126], [24, 148], [12, 150]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { chair: CHAIR },
  keyframes: [up, down],
  arrows: [[{ p: [74, 84], q: [74, 112], bend: 0 }]],
  labels: ['Bend the elbows and lower the hips', 'Push back up'],
  breath: ['in', 'out'],
  alt: 'Hands on the front edge of a chair seat behind the body, hips off the seat, seen from the side; breathing in, the elbows bend and the hips lower toward the floor; breathing out, the arms push back to straight.',
}

// Easier: knees bent with the feet close, so there is less weight on the arms; small range.
const easyUp: Pose = {
  ...up,
  N: limbs([102, 85], [104, 113], [54, 108], [56, 150], [44, 151]),
  F: limbs([106, 85], [108, 113], [58, 106], [60, 148], [48, 150]),
}
const easyDown: Pose = {
  head: [97, 50],
  sh: [100, 76],
  hip: [92, 122],
  N: limbs([124, 92], [104, 113], [52, 118], [54, 150], [42, 151]),
  F: limbs([128, 92], [108, 113], [56, 116], [58, 148], [46, 150]),
}
const easierFigure: FigureSpec = {
  ...figure,
  keyframes: [easyUp, easyDown],
  arrows: [[{ p: [74, 76], q: [74, 102], bend: 0 }]],
  alt: 'Hands on the front edge of a chair seat behind the body, knees bent with the feet close, seen from the side; breathing in, the elbows bend a little and the hips lower; breathing out, the arms push back to straight.',
}

const steps = [
  'Sit on the front edge of a sturdy chair, hands beside your hips, then slide your hips off the seat. Walk your feet out.',
  'Keep your back close to the chair and your shoulders down away from your ears.',
  'Breathe in and bend your elbows (no more than 90°) to lower your hips toward the floor.',
  'Breathe out and press back up until your arms are straight.',
]

export const chairDip: Exercise = {
  id: 'chair-dip',
  name: 'Chair dip',
  technique: 'strength',
  worksAreas: ['arms', 'chest', 'shoulders'],
  loadsAreas: ['shoulders', 'wrists'],
  equipment: ['chair'],
  level: 'beginner',
  phases: ['main'],
  position: 'seated',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  caution:
    'Use a sturdy chair that can’t slide. Stop if the front of your shoulders pinches; dip less deep.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 10], sets: 2, perSide: false },
    steps,
    cues: ['Back close to the chair', 'Elbows back, not out', 'Shoulders away from ears'],
    breathing: 'Breathe in as you lower, out as you push up.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 2, perSide: false },
    steps: [
      'Sit on the front edge of a sturdy chair, hands beside your hips, then slide your hips off the seat. Keep your knees bent and your feet close.',
      steps[1],
      'Breathe in and bend your elbows a little to lower your hips a short way.',
      steps[3],
    ],
    cues: ['Knees bent, feet close', 'Small range', 'Shoulders away from ears'],
    breathing: 'Breathe in as you lower, out as you push up.',
    figure: easierFigure,
    secondsPerRep: 4,
  },
}
