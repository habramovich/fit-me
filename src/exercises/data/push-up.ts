import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Upper-body strength. Side view facing left, hands on the mat under the shoulders, body in one
// line. Lower the chest toward the mat, push back up. Standard from the toes; easier on the knees.
const up: Pose = {
  head: [40, 83],
  sh: [62, 90],
  hip: [108, 110],
  N: limbs([62, 119], [62, 148], [148, 125], [186, 141], [196, 150]),
  F: limbs([68, 119], [68, 148], [142, 125], [180, 141], [190, 150]),
}
const down: Pose = {
  head: [33, 113],
  sh: [56, 120],
  hip: [104, 126],
  N: limbs([84, 131], [62, 148], [146, 134], [186, 141], [196, 150]),
  F: limbs([90, 131], [68, 148], [140, 134], [180, 141], [190, 150]),
}

const figure: FigureSpec = {
  view: 'side',
  keyframes: [up, down],
  arrows: [[{ p: [12, 90], q: [12, 116], bend: 0 }]],
  labels: ['Lower the chest toward the mat', 'Push the floor away'],
  breath: ['in', 'out'],
  alt: 'In a straight line from head to toes with hands on the mat under the shoulders, seen from the side; breathing in, the elbows bend and the chest lowers toward the mat; breathing out, the arms push back to straight.',
}

// Easier: on the knees, shins raised behind, body in a line from head to knees.
const kneesUp: Pose = {
  head: [40, 83],
  sh: [62, 90],
  hip: [114, 124],
  N: limbs([62, 119], [62, 148], [148, 147], [189, 137], [199, 142]),
  F: limbs([68, 119], [68, 148], [142, 147], [183, 137], [193, 142]),
}
const kneesDown: Pose = {
  head: [36, 113],
  sh: [58, 122],
  hip: [112, 137],
  N: limbs([86, 133], [62, 148], [148, 147], [189, 137], [199, 142]),
  F: limbs([92, 133], [68, 148], [142, 147], [183, 137], [193, 142]),
}

const kneesFigure: FigureSpec = {
  view: 'side',
  keyframes: [kneesUp, kneesDown],
  arrows: [[{ p: [12, 90], q: [12, 116], bend: 0 }]],
  labels: ['Lower the chest toward the mat', 'Push the floor away'],
  breath: ['in', 'out'],
  alt: 'On the hands and knees with the body in a line from head to knees, seen from the side; breathing in, the elbows bend and the chest lowers toward the mat; breathing out, the arms push back to straight.',
}

const steps = [
  'Place your hands on the mat under your shoulders, a little wider than them, and step your feet back so your body makes one line from head to heels.',
  'Tighten your belly and squeeze your glutes so your hips don’t sag.',
  'Breathe in and bend your elbows (about 45° from your sides) to lower your chest toward the mat.',
  'Breathe out and push the floor away until your arms are straight.',
]

export const pushUp: Exercise = {
  id: 'push-up',
  name: 'Push-up',
  technique: 'strength',
  worksAreas: ['chest', 'arms', 'shoulders', 'core'],
  loadsAreas: ['wrists', 'shoulders'],
  equipment: ['mat'],
  level: 'intermediate',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 8,
  caution:
    'Use the easier version, or the wall push-up, if your wrists or shoulders hurt. Keep your body in one line.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [4, 10], sets: 2, perSide: false },
    steps,
    cues: ['Body in one line', 'Elbows at 45°', 'Push the floor away'],
    breathing: 'Breathe in as you lower, out as you push up.',
    figure,
    secondsPerRep: 4,
  },
  easier: {
    dose: { kind: 'reps', reps: 8, range: [6, 12], sets: 2, perSide: false },
    steps: [
      'Kneel on the mat with your hands under your shoulders, a little wider than them, and walk your hands forward until your body makes one line from head to knees.',
      steps[1],
      steps[2],
      steps[3],
    ],
    cues: ['Line from head to knees', 'Elbows at 45°', 'Push the floor away'],
    breathing: 'Breathe in as you lower, out as you push up.',
    figure: kneesFigure,
    secondsPerRep: 4,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 2, perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Breathe in and lower your chest slowly, counting three seconds.',
      steps[3],
    ],
    cues: ['Three seconds down', 'Body in one line', 'Push the floor away'],
    breathing: 'Breathe in as you lower slowly, out as you push up.',
    figure,
    secondsPerRep: 6,
  },
}
