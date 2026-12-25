import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Core strength, held, per side. Front view: lying on the figure's right side, elbow under the
// shoulder; the hips lift so the body is one diagonal line from head to feet, top arm reaching up.
const lying: Pose = {
  head: [44, 128],
  sh: [68, 136],
  hip: [112, 143],
  N: limbs([58, 148], [84, 149], [154, 147], [196, 148], [206, 150]),
  F: limbs([96, 126], [112, 136], [154, 144], [196, 145], [206, 148]),
}
const lifted: Pose = {
  head: [46, 100],
  sh: [70, 118],
  hip: [114, 130],
  N: limbs([70, 148], [94, 149], [156, 142], [196, 148], [206, 150]),
  F: limbs([74, 90], [78, 62], [156, 139], [196, 145], [206, 148]),
}

const figure: FigureSpec = {
  view: 'front',
  keyframes: [lying, lifted],
  arrows: [[{ p: [118, 148], q: [118, 118], bend: 0 }]],
  labels: ['Lift the hips and hold the line', 'Lower the hips'],
  alt: 'Lying on the right side with the elbow under the shoulder; the hips lift so the body makes one straight diagonal line from head to feet, the top arm reaching up, and holds; then the hips lower.',
}

// Easier: from the knees. The lower leg bends back, the knees stay on the mat.
const kneesLying: Pose = {
  ...lying,
  N: limbs([58, 148], [84, 149], [150, 148], [172, 138], [180, 142]),
  F: limbs([96, 126], [112, 136], [150, 144], [172, 134], [180, 138]),
}
const kneesLifted: Pose = {
  ...lifted,
  hip: [110, 134],
  N: limbs([70, 148], [94, 149], [150, 148], [172, 138], [180, 142]),
  F: limbs([74, 90], [78, 62], [150, 142], [172, 132], [180, 136]),
}
const kneesFigure: FigureSpec = {
  view: 'front',
  keyframes: [kneesLying, kneesLifted],
  arrows: [[{ p: [112, 148], q: [112, 122], bend: 0 }]],
  labels: ['Lift the hips and hold the line', 'Lower the hips'],
  alt: 'Lying on the right side with the knees bent and the elbow under the shoulder; the hips lift so the body makes a straight line from head to knees, the top arm reaching up, and holds; then the hips lower.',
}

const steps = [
  'Lie on your right side with your elbow right under your shoulder, legs straight and stacked.',
  'Breathe out and lift your hips until your body makes one line from head to feet.',
  'Reach your top arm to the ceiling and hold, breathing steadily.',
  'Lower your hips, roll over and repeat on the other side.',
]

export const sidePlank: Exercise = {
  id: 'side-plank',
  name: 'Side plank',
  technique: 'strength',
  worksAreas: ['core', 'hips', 'shoulders'],
  loadsAreas: ['shoulders', 'wrists'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: ['balance'],
  batch: 8,
  caution:
    'Keep your elbow under your shoulder. Use the easier version from the knees if your shoulder complains.',
  standard: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps,
    cues: [
      'Hips high, body in one line',
      'Elbow under shoulder',
      'Breathe; don’t hold your breath',
    ],
    breathing: 'Breathe steadily throughout; never hold your breath in the hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 25], perSide: true },
    steps: [
      'Lie on your right side with your elbow under your shoulder and your knees bent behind you.',
      'Breathe out and lift your hips until your body makes one line from head to knees.',
      steps[2],
      steps[3],
    ],
    cues: ['Line from head to knees', 'Elbow under shoulder', 'Steady breath'],
    breathing: 'Breathe steadily throughout.',
    figure: kneesFigure,
  },
}
