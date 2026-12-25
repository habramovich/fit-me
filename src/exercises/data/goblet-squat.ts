import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Strength and bone loading for the legs. Side view facing left, a kettlebell held at the chest
// with both hands. Sit the hips back and down, then stand. Easier: squat down to a chair.
const bell = { hand: 'both', hang: 'down' } as const
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([94, 72], [87, 57], [102, 126], [100, 150], [88, 151]),
  F: limbs([98, 72], [91, 57], [106, 126], [105, 150], [93, 151]),
}
const squatting: Pose = {
  head: [100, 48],
  sh: [104, 64],
  hip: [122, 108],
  N: limbs([98, 88], [86, 70], [88, 116], [94, 150], [82, 151]),
  F: limbs([102, 88], [90, 70], [92, 116], [99, 150], [87, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [standing, squatting],
  arrows: [[{ p: [136, 92], q: [136, 118], bend: 0 }]],
  labels: ['Sit your hips back and down', 'Stand up through your feet'],
  breath: ['in', 'out'],
  alt: 'Standing and holding a kettlebell at the chest with both hands, seen from the side; breathing in, the hips sit back and down into a squat; breathing out, the legs push and the body stands tall.',
}

// Easier: squat down until the seat of a chair, then stand.
const CHAIR: [number, number] = [100, 117]
const seated: Pose = {
  head: [112, 34],
  sh: [118, 56],
  hip: [124, 104],
  N: limbs([108, 78], [98, 64], [88, 106], [86, 150], [72, 151]),
  F: limbs([112, 78], [102, 64], [92, 106], [90, 150], [76, 151]),
}
const chairFigure: FigureSpec = {
  view: 'side',
  props: { bell, chair: CHAIR },
  keyframes: [standing, seated],
  arrows: [[{ p: [138, 70], q: [138, 98], bend: 0 }]],
  labels: ['Sit back and down until you touch the chair', 'Stand up through your feet'],
  breath: ['in', 'out'],
  alt: 'Standing in front of a chair and holding a kettlebell at the chest, seen from the side; breathing in, the hips sit back until they touch the chair; breathing out, the legs push and the body stands tall.',
}

const steps = [
  'Stand with your feet a little wider than your hips, toes slightly out. Hold the kettlebell by the horns at your chest, elbows pointing down. Choose a weight you can lift with good form.',
  'Breathe in and sit your hips back and down, keeping your chest tall and your heels on the floor.',
  'Go as low as is comfortable, with your knees tracking over your toes.',
  'Breathe out and push through your feet to stand.',
]

// Harder (016): hold the bottom of the squat for three seconds.
const pauseFigure: FigureSpec = {
  ...figure,
  labels: ['Sit down and hold for three seconds', 'Stand up through your feet'],
  alt: 'Standing and holding a kettlebell at the chest with both hands, seen from the side; breathing in, the hips sit back and down into a squat and hold there for three seconds; breathing out, the legs push and the body stands tall.',
}

export const gobletSquat: Exercise = {
  id: 'goblet-squat',
  name: 'Goblet squat',
  technique: 'strength',
  worksAreas: ['quads', 'glutes', 'core'],
  loadsAreas: ['knees'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 8,
  caution:
    'Squat only as low as your knees allow, knees over your toes. Use the chair version if your knees ache.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 12], sets: 2, perSide: false },
    steps,
    cues: ['Chest tall, elbows down', 'Knees over toes', 'Push through the feet'],
    breathing: 'Breathe in as you sit down, out as you stand.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: false },
    steps: [
      'Stand with your back to a sturdy chair, feet a little wider than your hips. Hold the kettlebell at your chest.',
      'Breathe in and sit your hips back and down until you lightly touch the chair.',
      'Breathe out and push through your feet to stand.',
    ],
    cues: ['Touch the chair, don’t drop', 'Chest tall', 'Push through the feet'],
    breathing: 'Breathe in as you sit down, out as you stand.',
    figure: chairFigure,
    secondsPerRep: 5,
    equipment: ['kettlebell', 'chair'],
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: false },
    steps: [
      steps[0],
      'Breathe in and sit your hips back and down, chest tall and heels on the floor.',
      'Hold still at the bottom for three seconds, breathing.',
      'Breathe out and push through your feet to stand.',
    ],
    cues: ['Three-second pause', 'Chest tall', 'Knees over toes'],
    breathing: 'Breathe in as you sit down, keep breathing in the pause, out as you stand.',
    figure: pauseFigure,
    secondsPerRep: 7,
  },
}
