import { limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Upper-back turning while lying on the side. Front view, lying on the figure's right side, head
// left, knees bent and stacked. The top arm (F) starts in front of the chest (toward the viewer, so
// drawn short), lifts to the ceiling and opens to the other side.
const closed: Pose = {
  head: [44, 135],
  sh: [68, 138],
  hip: [112, 142],
  N: limbs([56, 150], [74, 150], [150, 147], [174, 134], [182, 138]),
  F: limbs([86, 150], [76, 149], [150, 140], [174, 127], [182, 131]),
}
const up = withPose(closed, {
  F: limbs([82, 110], [80, 82], [150, 140], [174, 127], [182, 131]),
})
const open = withPose(closed, {
  F: limbs([60, 118], [36, 102], [150, 140], [174, 127], [182, 131]),
})

const figure: FigureSpec = {
  view: 'front',
  keyframes: [closed, up, open, up],
  arrows: [
    [{ p: [104, 144], q: [98, 90], bend: 12 }],
    [{ p: [76, 68], q: [30, 86], bend: 10 }],
    [{ p: [30, 86], q: [76, 68], bend: -10 }],
    [{ p: [98, 90], q: [104, 144], bend: -12 }],
  ],
  labels: [
    'Lift the top arm to the ceiling',
    'Open it behind you, let your chest turn',
    'Bring the arm back up',
    'Close the book',
  ],
  breath: ['in', 'out', 'in', 'out'],
  alt: 'Lying on one side with the knees bent and stacked and both arms in front; the top arm lifts to the ceiling and then opens to the other side as the chest turns, and comes back the same way.',
}

const paused: FigureSpec = { ...figure, holdShare: 0.5 }

const halfway: FigureSpec = {
  view: 'front',
  keyframes: [closed, up],
  arrows: [[{ p: [104, 144], q: [98, 90], bend: 12 }]],
  labels: ['Lift the top arm to the ceiling', 'Close the book'],
  breath: ['in', 'out'],
  alt: 'Lying on one side with the knees bent and stacked and both arms in front; the top arm lifts to the ceiling and comes back down.',
}

const steps = [
  'Lie on your side, a cushion under your head, knees bent and stacked, arms out in front, palms together.',
  'Breathe in and lift your top arm toward the ceiling.',
  'Breathe out and open it to the other side, eyes following your hand, knees staying together.',
  'Come back the same way. Finish the reps, then lie on the other side.',
]

export const openBook: Exercise = {
  id: 'open-book',
  name: 'Open book',
  technique: 'mobility',
  worksAreas: ['upperBack', 'chest', 'shoulders'],
  loadsAreas: ['shoulders'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['warmup', 'main', 'cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Keep your knees stacked and turn only as far as is comfortable. Stop if your shoulder or back hurts.',
  standard: {
    dose: { kind: 'reps', reps: 5, range: [4, 8], sets: 1, perSide: true },
    steps,
    cues: ['Knees stay together', 'Eyes follow the hand', 'Turn from the upper back'],
    breathing: 'Breathe in as the arm lifts, out as it opens.',
    figure,
    secondsPerRep: 9,
  },
  easier: {
    dose: { kind: 'reps', reps: 5, range: [4, 6], sets: 1, perSide: true },
    steps: [
      steps[0],
      'Breathe in and lift your top arm only to the ceiling, halfway open.',
      'Breathe out and bring it back. Finish the reps, then lie on the other side.',
    ],
    cues: ['Halfway is enough', 'Knees stay together', 'Move slowly'],
    breathing: 'Breathe in as the arm lifts, out as it comes down.',
    figure: halfway,
    secondsPerRep: 6,
  },
  harder: {
    dose: { kind: 'reps', reps: 5, range: [4, 8], sets: 1, perSide: true },
    steps: [
      steps[0],
      steps[1],
      steps[2],
      'Stay open for a full breath, letting the chest turn a little more.',
      steps[3],
    ],
    cues: ['Breathe while open', 'Knees stay together', 'Turn from the upper back'],
    breathing: 'Breathe out as you open, take a full breath there, then come back.',
    figure: paused,
    secondsPerRep: 12,
  },
}
