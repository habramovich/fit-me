import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Warm-up for the trunk, shoulders and grip. Front view: the kettlebell is passed round the waist
// from hand to hand, in front, to the other side, behind the back and back to the first hand, while
// the hips stay still. The dotted ring shows the path. N = the figure's right (viewer's left).
const body: Pick<Pose, 'head' | 'sh' | 'hip'> = { head: [125, 26], sh: [125, 48], hip: [125, 94] }
const nearLeg = [
  [118, 122],
  [116, 150],
  [106, 151],
] as [number, number][]
const farLeg = [
  [132, 122],
  [134, 150],
  [144, 151],
] as [number, number][]
const pose = (n: [number, number][], f: [number, number][]): Pose => ({
  ...body,
  N: limbs(n[0], n[1], nearLeg[0], nearLeg[1], nearLeg[2]),
  F: limbs(f[0], f[1], farLeg[0], farLeg[1], farLeg[2]),
})
const nearDown: [number, number][] = [
  [106, 72],
  [104, 96],
]
const farDown: [number, number][] = [
  [144, 72],
  [146, 96],
]

const nearSide = pose(
  [
    [104, 74],
    [99, 98],
  ],
  farDown,
)
const inFront = pose(
  [
    [108, 78],
    [121, 98],
  ],
  [
    [142, 78],
    [129, 98],
  ],
)
const farSide = pose(nearDown, [
  [146, 74],
  [151, 98],
])
const behind = pose(
  [
    [103, 77],
    [119, 92],
  ],
  [
    [147, 77],
    [131, 92],
  ],
)

const figure: FigureSpec = {
  view: 'front',
  props: { bell: { hand: 'N', hang: 'down', at: ['N', 'both', 'F', 'back'] } },
  ring: { center: [125, 104], rx: 34, ry: 10, start: Math.PI, dir: -1 },
  keyframes: [nearSide, inFront, farSide, behind],
  arrows: [[], [], [], []],
  labels: [
    'Bring the bell round to the front',
    'Take it in the other hand and round the side',
    'Pass it behind your back',
    'Take it back in the first hand',
  ],
  alt: 'Standing, seen from the front, passing a kettlebell round the waist from hand to hand: from one side to the front, into the other hand, round that side, behind the back and back to the first hand, while the hips stay still.',
}

// Easier: pass the bell from hand to hand in front of the body only.
const frontFigure: FigureSpec = {
  view: 'front',
  props: { bell: { hand: 'N', hang: 'down', at: ['N', 'F'] } },
  keyframes: [nearSide, farSide],
  arrows: [[{ p: [100, 116], q: [150, 116], bend: -8 }]],
  labels: ['Pass the bell to the other hand in front', 'And back again'],
  alt: 'Standing, seen from the front, passing a kettlebell from one hand to the other in front of the body and back again, the hips still.',
}

export const aroundTheWorld: Exercise = {
  id: 'around-the-world',
  name: 'Around the world',
  technique: 'mobility',
  worksAreas: ['core', 'shoulders', 'arms'],
  loadsAreas: [],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution: 'Keep your hips still and the bell close to your body. Start with a light bell.',
  standard: {
    dose: {
      kind: 'reps',
      reps: 5,
      range: [3, 8],
      sets: 1,
      perSide: false,
      repsNote: 'each direction',
    },
    steps: [
      'Stand tall, feet hip-width apart, holding the kettlebell by the handle in one hand at your side.',
      'Bring it round to the front and take it in the other hand.',
      'Carry it round that side and behind your back, and pass it back to the first hand.',
      'Keep going round, then change direction.',
    ],
    cues: ['Hips still', 'Bell close', 'Smooth hand-overs'],
    breathing: 'Breathe steadily as the bell goes round.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: false },
    steps: [
      'Stand tall holding the kettlebell by the handle in one hand at your side.',
      'Swing it gently across the front of your body and take it in the other hand.',
      'Pass it back the same way.',
    ],
    cues: ['Hips still', 'Bell close', 'Smooth hand-overs'],
    breathing: 'Breathe steadily as you pass the bell.',
    figure: frontFigure,
    secondsPerRep: 3,
  },
}
