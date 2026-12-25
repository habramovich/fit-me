import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Shoulder mobility and strength. Front view: the kettlebell, held upside down by the horns, circles
// slowly around the head. The dotted ring shows the path (it passes in front, to the viewer's
// right, behind the head, then to the viewer's left).
const bell = { hand: 'both', hang: 'arm' } as const
const legs = {
  kn: [118, 122] as [number, number],
  an: [116, 150] as [number, number],
  to: [106, 151] as [number, number],
}
const farLegs = {
  kn: [132, 122] as [number, number],
  an: [134, 150] as [number, number],
  to: [144, 151] as [number, number],
}
const body: Pick<Pose, 'head' | 'sh' | 'hip'> = { head: [125, 32], sh: [125, 54], hip: [125, 100] }

const front: Pose = {
  ...body,
  N: limbs([108, 74], [121, 62], legs.kn, legs.an, legs.to),
  F: limbs([142, 74], [129, 62], farLegs.kn, farLegs.an, farLegs.to),
}
const right: Pose = {
  ...body,
  N: limbs([136, 66], [150, 44], legs.kn, legs.an, legs.to),
  F: limbs([152, 60], [162, 40], farLegs.kn, farLegs.an, farLegs.to),
}
const behind: Pose = {
  ...body,
  N: limbs([106, 38], [120, 22], legs.kn, legs.an, legs.to),
  F: limbs([144, 38], [130, 22], farLegs.kn, farLegs.an, farLegs.to),
}
const left: Pose = {
  ...body,
  N: limbs([98, 60], [88, 40], legs.kn, legs.an, legs.to),
  F: limbs([114, 66], [100, 44], farLegs.kn, farLegs.an, farLegs.to),
}

const figure: FigureSpec = {
  view: 'front',
  props: { bell },
  ring: { center: [125, 34], rx: 36, ry: 10, start: Math.PI / 2, dir: -1 },
  keyframes: [front, right, behind, left],
  arrows: [[], [], [], []],
  labels: [
    'Circle the bell to the right of your head',
    'Carry it behind your head',
    'Bring it round to the left',
    'Return in front of your chin',
  ],
  alt: 'Standing and holding a kettlebell upside down by the horns at the chest, seen from the front; the bell circles slowly around the head: to the right, behind the head, to the left, and back in front of the chin.',
}

// Easier: a smaller circle, bell close to the head and the elbows tucked.
const smallRight: Pose = {
  ...body,
  N: limbs([120, 70], [136, 54], legs.kn, legs.an, legs.to),
  F: limbs([146, 68], [148, 52], farLegs.kn, farLegs.an, farLegs.to),
}
const smallBehind: Pose = {
  ...body,
  N: limbs([108, 46], [118, 34], legs.kn, legs.an, legs.to),
  F: limbs([142, 46], [132, 34], farLegs.kn, farLegs.an, farLegs.to),
}
const smallLeft: Pose = {
  ...body,
  N: limbs([100, 68], [102, 52], legs.kn, legs.an, legs.to),
  F: limbs([130, 70], [114, 54], farLegs.kn, farLegs.an, farLegs.to),
}
const smallFigure: FigureSpec = {
  ...figure,
  ring: { center: [125, 40], rx: 24, ry: 8, start: Math.PI / 2, dir: -1 },
  keyframes: [front, smallRight, smallBehind, smallLeft],
  alt: 'Standing and holding a kettlebell upside down by the horns at the chest, seen from the front; the bell makes a small circle around the head: to the right, behind the head, to the left, and back in front of the chin.',
}

const steps = [
  'Stand tall with your feet hip-width apart. Hold the kettlebell upside down by the horns, close to your chest. Choose a light weight.',
  'Keeping your elbows close to the bell, circle it slowly around your head, passing behind your neck.',
  'Keep your ribs down and your hips still. Circle the same number of times in each direction.',
]

// Harder (016): the halo half-kneeling, one knee on the mat and the other foot forward. The whole
// figure sits lower; the arms move as in the standing halo.
const KNEEL_DROP = 28
const kneel = (p: Pose): Pose => {
  const down = (q: [number, number]): [number, number] => [q[0], q[1] + KNEEL_DROP]
  return {
    head: down(p.head),
    sh: down(p.sh),
    hip: down(p.hip),
    N: limbs(down(p.N.el), down(p.N.wr), [118, 150], [120, 151], [122, 151]),
    F: limbs(down(p.F.el), down(p.F.wr), [138, 126], [140, 150], [150, 151]),
  }
}
const kneelingFigure: FigureSpec = {
  ...figure,
  ring: { center: [125, 34 + KNEEL_DROP], rx: 36, ry: 10, start: Math.PI / 2, dir: -1 },
  keyframes: figure.keyframes.map(kneel),
  alt: 'Kneeling on one knee with the other foot forward, holding a kettlebell upside down by the horns at the chest, seen from the front; the bell circles slowly around the head: to the right, behind the head, to the left, and back in front of the chin.',
}

export const kettlebellHalo: Exercise = {
  id: 'kettlebell-halo',
  name: 'Kettlebell halo',
  technique: 'mobility',
  worksAreas: ['shoulders', 'upperBack', 'arms'],
  loadsAreas: ['shoulders'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  caution:
    'Use a light bell and move it slowly round your head. Keep the circle smaller if your shoulders complain.',
  standard: {
    dose: {
      kind: 'reps',
      reps: 6,
      range: [4, 10],
      sets: 1,
      perSide: false,
      repsNote: 'each direction',
    },
    steps,
    cues: ['Slow, wide circles', 'Ribs down', 'Elbows close to the bell'],
    breathing: 'Breathe steadily; breathe out as the bell passes behind your head.',
    figure,
    secondsPerRep: 6,
  },
  easier: {
    dose: {
      kind: 'reps',
      reps: 4,
      range: [3, 6],
      sets: 1,
      perSide: false,
      repsNote: 'each direction',
    },
    steps: [
      steps[0],
      'Circle the bell slowly in a small circle close to your head. A lighter bell makes this easier.',
      steps[2],
    ],
    cues: ['Small circles', 'Light bell', 'Ribs down'],
    breathing: 'Breathe steadily throughout.',
    figure: smallFigure,
    secondsPerRep: 6,
  },
  harder: {
    dose: {
      kind: 'reps',
      reps: 6,
      range: [4, 10],
      sets: 1,
      perSide: false,
      repsNote: 'each direction',
    },
    equipment: ['kettlebell', 'mat'],
    position: 'kneeling',
    steps: [
      'Kneel on one knee on the mat, the other foot flat in front. Hold the kettlebell upside down by the horns, close to your chest.',
      steps[1],
      'Squeeze the glute of the kneeling leg and keep your ribs down. Circle the same number of times in each direction.',
    ],
    cues: ['Kneeling tall', 'Ribs down', 'Elbows close'],
    breathing: 'Breathe steadily as the bell circles.',
    figure: kneelingFigure,
    secondsPerRep: 6,
  },
}
