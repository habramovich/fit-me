import { SIDE_CHAIR, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Upper-back extension over a chair back. Side view, facing left, sitting well back on the seat,
// hands behind the head: the upper back reaches over the top of the chair back while the hips and
// lower back stay still.
const tall: Pose = {
  head: [118, 32],
  sh: [126, 55],
  hip: [129, 103],
  N: limbs([101, 46], [126, 31], [89, 104], [89, 150], [75, 150]),
  F: limbs([104, 44], [128, 30], [93, 104], [93, 150], [79, 150]),
}
const over = withPose(tall, {
  head: [162, 35],
  sh: [149, 50],
  ctrl: [123, 64],
  N: limbs([133, 30], [163, 31], tall.N.kn, tall.N.an, tall.N.to),
  F: limbs([136, 28], [165, 30], tall.F.kn, tall.F.an, tall.F.to),
})

const figure: FigureSpec = {
  view: 'side',
  props: { chair: SIDE_CHAIR },
  keyframes: [tall, over],
  arrows: [[{ p: [120, 12], q: [160, 12], bend: 10 }]],
  labels: ['Reach your upper back over the chair back', 'Sit tall again'],
  breath: ['in', 'out'],
  nose: 'left',
  alt: 'Sitting on a chair with the hands behind the head, seen from the side; breathing in, the upper back reaches backward over the top of the chair back with the eyes lifting; breathing out, the body sits tall again.',
}

const partway = withPose(tall, {
  head: [138, 31],
  sh: [137, 54],
  ctrl: [125, 76],
  N: limbs([113, 40], [145, 30], tall.N.kn, tall.N.an, tall.N.to),
  F: limbs([116, 38], [147, 29], tall.F.kn, tall.F.an, tall.F.to),
})
const small: FigureSpec = {
  ...figure,
  keyframes: [tall, partway],
  arrows: [[{ p: [122, 12], q: [142, 12], bend: 6 }]],
}

const reaching = withPose(over, {
  N: limbs([168, 31], [189, 15], tall.N.kn, tall.N.an, tall.N.to),
  F: limbs([170, 28], [191, 12], tall.F.kn, tall.F.an, tall.F.to),
})
const long: FigureSpec = {
  ...figure,
  keyframes: [tall, reaching],
  labels: ['Reach your arms back over the chair', 'Sit tall, hands behind your head'],
  alt: 'Sitting on a chair, seen from the side; breathing in, the upper back reaches backward over the top of the chair back and the arms stretch long overhead; breathing out, the body sits tall again with the hands behind the head.',
}

const steps = [
  'Sit well back on a steady chair, feet flat, the top of its back just below your shoulder blades.',
  'Put your hands behind your head, elbows forward.',
  'Breathe in and reach your upper back over the top of the chair, lifting your eyes.',
  'Breathe out and sit tall again. Your hips and lower back stay still.',
]

export const chairUpperBackStretch: Exercise = {
  id: 'chair-upper-back-stretch',
  name: 'Upper-back stretch over a chair',
  technique: 'mobility',
  worksAreas: ['upperBack', 'chest', 'shoulders'],
  loadsAreas: ['upperBack'],
  equipment: ['chair'],
  level: 'beginner',
  phases: ['warmup', 'main'],
  position: 'seated',
  intensity: 'gentle',
  tags: [],
  batch: 12,
  caution:
    'Use a steady chair that can’t roll. Bend at the top of the chair back, never in your lower back.',
  standard: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: false },
    steps,
    cues: ['Lower back still', 'Bend at the chair top', 'Eyes follow'],
    breathing: 'Breathe in as you reach back, out as you sit tall.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 1, perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Breathe in and lean your upper back only a little way over the chair.',
      steps[3],
    ],
    cues: ['Small movement', 'Lower back still', 'Easy breath'],
    breathing: 'Breathe in as you reach back, out as you sit tall.',
    figure: small,
    secondsPerRep: 5,
  },
  harder: {
    dose: { kind: 'reps', reps: 8, range: [6, 10], sets: 1, perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Breathe in, reach your upper back over the chair and stretch your arms long overhead.',
      'Breathe out, bring your hands behind your head and sit tall.',
    ],
    cues: ['Arms long', 'Lower back still', 'Ribs down'],
    breathing: 'Breathe in as you reach, out as you come back.',
    figure: long,
    secondsPerRep: 6,
  },
}
