import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Shoulder stability, the sides of the trunk and the backs of the legs. Front view, feet wide. The
// kettlebell is held straight overhead in the figure's right hand (N, drawn on the viewer's left)
// and stays there, arm vertical, while the hips push out toward that side and the body hinges down
// to the other side, the free hand sliding down the leg. Easier: the bell in the low hand instead.
const startBody: Pick<Pose, 'head' | 'sh' | 'hip'> = {
  head: [125, 27],
  sh: [125, 50],
  hip: [125, 96],
}
const downBody: Pick<Pose, 'head' | 'sh' | 'hip'> = {
  head: [172, 56],
  sh: [154, 70],
  hip: [117, 96],
}
const nearLeg = [
  [111, 123],
  [106, 150],
  [96, 151],
] as [number, number][]
const farLeg = [
  [139, 123],
  [144, 150],
  [154, 151],
] as [number, number][]
const pose = (
  body: Pick<Pose, 'head' | 'sh' | 'hip'>,
  n: [number, number][],
  f: [number, number][],
): Pose => ({
  ...body,
  N: limbs(n[0], n[1], nearLeg[0], nearLeg[1], nearLeg[2]),
  F: limbs(f[0], f[1], farLeg[0], farLeg[1], farLeg[2]),
})

const top = pose(
  startBody,
  [
    [107, 28],
    [104, 5],
  ],
  [
    [144, 74],
    [146, 98],
  ],
)
const down = pose(
  downBody,
  [
    [139, 48],
    [139, 25],
  ],
  [
    [158, 97],
    [147, 122],
  ],
)

const figure: FigureSpec = {
  view: 'front',
  props: { bell: { hand: 'N', hang: 'down' } },
  keyframes: [top, down],
  arrows: [
    [
      { p: [100, 100], q: [86, 100], bend: 0 },
      { p: [168, 96], q: [162, 128], bend: -6 },
    ],
  ],
  labels: ['Push the hips out and slide down to the side', 'Rise back up, eyes on the bell'],
  breath: ['out', 'in'],
  alt: 'Standing with feet wide, a kettlebell held straight overhead in one hand, seen from the front; breathing out, the hips push out toward the bell side and the body hinges down to the other side, the free hand sliding down the leg while the bell arm stays vertical; breathing in, the body rises.',
}

// Easier: the top arm is empty; the bell hangs in the low hand, which slides toward the foot.
const lowTop = pose(
  startBody,
  [
    [110, 28],
    [110, 5],
  ],
  [
    [144, 74],
    [146, 98],
  ],
)
const lowDown = pose(
  downBody,
  [
    [139, 48],
    [139, 25],
  ],
  [
    [158, 98],
    [148, 124],
  ],
)
const lowFigure: FigureSpec = {
  ...figure,
  props: { bell: { hand: 'F', hang: 'down' } },
  keyframes: [lowTop, lowDown],
  labels: ['Push the hips out and lower the bell down the leg', 'Rise back up'],
  alt: 'Standing with feet wide, one arm straight overhead and a kettlebell hanging in the other hand, seen from the front; breathing out, the hips push out and the body hinges down to the side, the bell lowering along the leg; breathing in, the body rises.',
}

export const kettlebellWindmill: Exercise = {
  id: 'kettlebell-windmill',
  name: 'Kettlebell windmill',
  technique: 'strength',
  worksAreas: ['core', 'shoulders', 'hamstrings', 'hips'],
  loadsAreas: ['shoulders', 'lowerBack'],
  equipment: ['kettlebell'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution:
    'Learn it without the bell first and keep your eyes on the top hand. Stop if your lower back or shoulder pinches.',
  standard: {
    dose: { kind: 'reps', reps: 4, range: [3, 6], sets: 2, perSide: true },
    steps: [
      'Stand with your feet wider than your hips, toes turned slightly away from the bell side.',
      'Press the kettlebell straight overhead in one hand and lock the arm; look up at it.',
      'Breathe out, push your hips out toward the bell side and hinge down to the other side, sliding the free hand down the inside of that leg.',
      'Go only as far as your back stays long, then breathe in and rise. Do all the reps, then change sides.',
    ],
    cues: ['Bell arm vertical', 'Eyes on the bell', 'Hips push out'],
    breathing: 'Breathe out as you go down, in as you rise.',
    figure,
    secondsPerRep: 6,
  },
  easier: {
    dose: { kind: 'reps', reps: 5, range: [4, 6], sets: 2, perSide: true },
    steps: [
      'Stand with your feet wider than your hips, the kettlebell hanging in one hand.',
      'Raise the other arm straight overhead and look up at it.',
      'Breathe out, push your hips out toward the raised arm and hinge down, lowering the bell along the inside of the leg.',
      'Breathe in and rise. Do all the reps, then change sides.',
    ],
    cues: ['Top arm vertical', 'Eyes on the top hand', 'Hips push out'],
    breathing: 'Breathe out as you go down, in as you rise.',
    figure: lowFigure,
    secondsPerRep: 5,
  },
}
