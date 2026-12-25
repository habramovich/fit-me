import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Chest and arm strength that is kind to the shoulders: the floor stops the elbow. Side view, lying
// on the back with the head to the left and the knees bent. The near hand presses a kettlebell
// straight up over the shoulder and lowers until the upper arm rests on the mat.
const bell = { hand: 'N', hang: 'arm' } as const
const lying = {
  head: [64, 138] as [number, number],
  sh: [88, 137] as [number, number],
  hip: [148, 137] as [number, number],
}
const legsN = [
  [172, 110],
  [186, 148],
  [198, 151],
] as [number, number][]
const legsF = [
  [168, 111],
  [182, 148],
  [194, 151],
] as [number, number][]
const restingF = { el: [108, 146] as [number, number], wr: [126, 147] as [number, number] }

const down: Pose = {
  ...lying,
  N: limbs([92, 147], [92, 121], legsN[0], legsN[1], legsN[2]),
  F: limbs(restingF.el, restingF.wr, legsF[0], legsF[1], legsF[2]),
}
const up: Pose = {
  ...lying,
  N: limbs([88, 112], [88, 86], legsN[0], legsN[1], legsN[2]),
  F: limbs(restingF.el, restingF.wr, legsF[0], legsF[1], legsF[2]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [down, up],
  arrows: [[{ p: [70, 118], q: [70, 84], bend: 0 }]],
  labels: ['Press the bell straight up', 'Lower until the elbow touches the mat'],
  breath: ['out', 'in'],
  alt: 'Lying on the back with knees bent, one upper arm resting on the mat and a kettlebell held above the elbow, seen from the side; breathing out, the arm presses the bell straight up over the shoulder; breathing in, it lowers until the elbow touches the mat.',
}

// Easier: both hands round the one bell.
const bothBell = { hand: 'both', hang: 'arm' } as const
const bothDown: Pose = {
  ...lying,
  N: limbs([92, 147], [90, 121], legsN[0], legsN[1], legsN[2]),
  F: limbs([86, 146], [88, 121], legsF[0], legsF[1], legsF[2]),
}
const bothUp: Pose = {
  ...lying,
  N: limbs([90, 112], [89, 86], legsN[0], legsN[1], legsN[2]),
  F: limbs([86, 112], [87, 86], legsF[0], legsF[1], legsF[2]),
}
const bothFigure: FigureSpec = {
  ...figure,
  props: { bell: bothBell },
  keyframes: [bothDown, bothUp],
  alt: 'Lying on the back with knees bent, both hands holding one kettlebell above the chest with the elbows on the mat, seen from the side; breathing out, the arms press the bell straight up; breathing in, it lowers until the elbows touch the mat.',
}

export const floorPress: Exercise = {
  id: 'floor-press',
  name: 'Floor press',
  technique: 'strength',
  worksAreas: ['chest', 'arms', 'shoulders'],
  loadsAreas: ['shoulders'],
  equipment: ['kettlebell', 'mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution:
    'Roll onto your side to pick the bell up and put it down. Lower slowly, elbow about 45° from your body.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true },
    steps: [
      'Lie on your back on the mat, knees bent and feet flat. Roll to one side, take the kettlebell by the handle with that hand and roll back with it at your chest.',
      'Rest that upper arm on the mat, about 45° from your body, forearm upright, the bell on the back of your forearm.',
      'Breathe out and press the bell straight up over your shoulder.',
      'Breathe in and lower it until your elbow touches the mat. Do all the reps, roll to the side to put it down, then change sides.',
    ],
    cues: ['Elbow at 45°', 'Straight wrist', 'Lower slowly'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 10, range: [8, 12], sets: 2, perSide: false },
    steps: [
      'Lie on your back on the mat, knees bent and feet flat. Roll to one side, take the kettlebell and roll back with it at your chest.',
      'Hold it with both hands round the handle, elbows resting on the mat.',
      'Breathe out and press the bell straight up over your chest.',
      'Breathe in and lower it until your elbows touch the mat.',
    ],
    cues: ['Both hands', 'Elbows to the mat', 'Lower slowly'],
    breathing: 'Breathe out as you press, in as you lower.',
    figure: bothFigure,
    secondsPerRep: 4,
  },
}
