import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, front view, wide stance. Reach to the figure's right and tip the body over that long leg,
// the lower hand on the leg and the other arm straight up. Easier: a shorter stance, hand above the
// knee. Harder: hand at the ankle.
type Pts = [number, number][]
const body = (
  head: [number, number],
  sh: [number, number],
  hip: [number, number],
  nArm: Pts,
  fArm: Pts,
  nLeg: Pts,
  fLeg: Pts,
): Pose => ({
  head,
  sh,
  hip,
  N: limbs(nArm[0], nArm[1], nLeg[0], nLeg[1], nLeg[2]),
  F: limbs(fArm[0], fArm[1], fLeg[0], fLeg[1], fLeg[2]),
})
const wideLegs: [Pts, Pts] = [
  [
    [104, 124],
    [86, 150],
    [74, 151],
  ],
  [
    [146, 124],
    [164, 150],
    [176, 151],
  ],
]
const shortLegs: [Pts, Pts] = [
  [
    [110, 124],
    [96, 150],
    [84, 151],
  ],
  [
    [140, 124],
    [154, 150],
    [166, 151],
  ],
]
const armsOut = (legs: [Pts, Pts]) =>
  body(
    [125, 28],
    [125, 50],
    [125, 98],
    [
      [87, 52],
      [63, 54],
    ],
    [
      [163, 52],
      [187, 54],
    ],
    ...legs,
  )

const tipped = body(
  [73, 66],
  [94, 76],
  [130, 100],
  [
    [84, 106],
    [92, 134],
  ],
  [
    [110, 52],
    [110, 26],
  ],
  ...wideLegs,
)
const arrows: FigureSpec['arrows'] = [
  [
    { p: [62, 40], q: [46, 76], bend: -10 },
    { p: [166, 46], q: [128, 22], bend: -12 },
  ],
]
const figure: FigureSpec = {
  view: 'front',
  keyframes: [armsOut(wideLegs), tipped],
  arrows,
  labels: ['Reach to the side and tip down', 'Come back up'],
  alt: 'Standing in a wide stance seen from the front with the arms out; the body tips to one side over a long leg, the lower hand on the shin and the other arm straight up.',
}
const easierFigure: FigureSpec = {
  view: 'front',
  keyframes: [
    armsOut(shortLegs),
    body(
      [80, 60],
      [100, 74],
      [130, 98],
      [
        [92, 96],
        [104, 118],
      ],
      [
        [115, 50],
        [115, 26],
      ],
      ...shortLegs,
    ),
  ],
  arrows,
  labels: ['Tip a little, hand above the knee', 'Come back up'],
  alt: 'Standing with feet apart seen from the front; the body tips a little to one side, the lower hand above the knee and the other arm straight up.',
}
const harderFigure: FigureSpec = {
  view: 'front',
  keyframes: [
    armsOut(wideLegs),
    body(
      [66, 84],
      [88, 90],
      [134, 102],
      [
        [78, 118],
        [86, 144],
      ],
      [
        [104, 66],
        [104, 40],
      ],
      ...wideLegs,
    ),
  ],
  arrows,
  labels: ['Tip low, hand toward the ankle', 'Come back up'],
  alt: 'Standing in a wide stance seen from the front; the body tips low to one side, the lower hand near the ankle and the other arm straight up.',
}

const steps = [
  'Stand with your feet wide, right toes turned out, and hold your arms out level.',
  'Reach far to the right, then tip your body down over the right leg.',
  'Rest your right hand on your shin and stretch your left arm up.',
  'Hold, then come up and switch sides.',
]

const withGear = {
  gear: 'block' as const,
  text: 'Rest your lower hand on a block in front of your shin. You don’t reach as far, so your chest opens and your side stays long.',
}

export const trianglePose: Exercise = {
  id: 'triangle-pose',
  name: 'Triangle pose',
  technique: 'yoga',
  worksAreas: ['hamstrings', 'hips', 'core', 'chest'],
  loadsAreas: ['lowerBack'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['main', 'cooldown'],
  position: 'standing',
  intensity: 'gentle',
  tags: [],
  batch: 10,
  caution: 'Keep your front knee soft, not locked. Look down at the floor if your neck strains.',
  standard: {
    withGear,
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps,
    cues: ['Long side body', 'Soft front knee', 'Arms in one line'],
    breathing: 'Breathe out as you tip; slow breaths while you hold.',
    figure,
  },
  easier: {
    withGear,
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      'Stand with your feet a little apart, right toes turned out, arms out level.',
      'Tip your body a little to the right.',
      'Rest your right hand above your knee and stretch your left arm up.',
      'Hold, then come up and switch sides.',
    ],
    cues: ['Hand above the knee', 'Short stance', 'Chest open'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 40, range: [30, 60], perSide: true },
    steps: [
      steps[0],
      steps[1],
      'Slide your right hand down toward your ankle and stretch your left arm up.',
      'Hold, then come up and switch sides.',
    ],
    cues: ['Reach for the ankle', 'Chest open', 'Look up if easy'],
    breathing: 'Slow, long breaths while you hold.',
    figure: harderFigure,
  },
}
