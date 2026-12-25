import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Core strength, held. Side view facing left, on the forearms, body in one line from head to heels.
// Standard starts on the knees and lifts into the plank; easier stays on the knees; harder lifts a
// foot, alternating.
const kneesStart: Pose = {
  head: [43, 111],
  sh: [66, 118],
  hip: [112, 133],
  N: limbs([66, 148], [38, 148], [150, 148], [192, 147], [204, 150]),
  F: limbs([72, 148], [44, 148], [144, 148], [186, 147], [198, 150]),
}
const held: Pose = {
  head: [43, 111],
  sh: [66, 118],
  hip: [114, 127],
  N: limbs([66, 148], [38, 148], [156, 135], [196, 142], [206, 150]),
  F: limbs([72, 148], [44, 148], [150, 135], [190, 142], [200, 150]),
}

const figure: FigureSpec = {
  view: 'side',
  keyframes: [kneesStart, held],
  arrows: [[{ p: [128, 108], q: [128, 88], bend: 0 }]],
  labels: ['Lift the knees and hold the line', 'Lower the knees'],
  alt: 'On the forearms and knees, seen from the side; the knees lift so the body makes one straight line from head to heels, and holds there; then the knees lower.',
}

// Easier: stay on the knees, hips in line with the shoulders.
const hipsLow: Pose = {
  ...kneesStart,
  hip: [110, 138],
}
const kneesLine: Pose = {
  ...kneesStart,
  hip: [112, 128],
}
const kneesFigure: FigureSpec = {
  view: 'side',
  keyframes: [hipsLow, kneesLine],
  arrows: [[{ p: [130, 108], q: [130, 90], bend: 0 }]],
  labels: ['Lift the hips in line with the shoulders', 'Lower the hips'],
  alt: 'On the forearms and knees, seen from the side; the hips lift until the body makes a straight line from head to knees, and hold there; then the hips lower.',
}

// Harder: a foot lifts a little, near then far.
const liftNear: Pose = {
  ...held,
  N: limbs([66, 148], [38, 148], [156, 128], [198, 130], [208, 136]),
}
const liftFar: Pose = {
  ...held,
  F: limbs([72, 148], [44, 148], [150, 128], [192, 130], [202, 136]),
}
const harderFigure: FigureSpec = {
  view: 'side',
  keyframes: [held, liftNear, held, liftFar],
  arrows: [
    [{ p: [214, 140], q: [214, 120], bend: 0 }],
    [{ p: [214, 120], q: [214, 140], bend: 0 }],
    [{ p: [208, 142], q: [208, 122], bend: 0 }],
    [{ p: [208, 122], q: [208, 142], bend: 0 }],
  ],
  labels: ['Lift one foot', 'Lower it', 'Lift the other foot', 'Lower it'],
  alt: 'In a forearm plank, seen from the side; one foot lifts a few centimetres and lowers, then the other, while the hips stay level.',
}

const steps = [
  'Come onto your forearms and knees, elbows right under your shoulders.',
  'Lift your knees, so your body makes one line from head to heels.',
  'Tighten your belly and squeeze your glutes; keep your neck long and your eyes on the mat.',
  'Hold, breathing steadily, then lower your knees.',
]

export const plank: Exercise = {
  id: 'plank',
  name: 'Plank',
  technique: 'strength',
  worksAreas: ['core', 'shoulders', 'glutes'],
  loadsAreas: ['wrists', 'shoulders'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 8,
  caution:
    'Drop your knees if your lower back sags or aches. Breathe steadily; never hold your breath.',
  standard: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: false },
    steps,
    cues: ['Body in one line', 'Elbows under shoulders', 'Breathe; don’t hold your breath'],
    breathing: 'Breathe steadily throughout; never hold your breath in the hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    steps: [
      steps[0],
      'Keep your knees on the mat and lift your hips until your body makes one line from head to knees.',
      steps[2],
      'Hold, breathing steadily, then lower your hips.',
    ],
    cues: ['Line from head to knees', 'Belly tight', 'Steady breath'],
    breathing: 'Breathe steadily throughout.',
    figure: kneesFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 40, range: [30, 60], perSide: false },
    steps: [
      steps[0],
      steps[1],
      'Keep your hips level and slowly lift one foot a few centimetres, lower it, then lift the other.',
      'Keep breathing steadily, then lower your knees.',
    ],
    cues: ['Hips level', 'Alternate feet', 'Breathe'],
    breathing: 'Breathe steadily throughout.',
    figure: harderFigure,
    pace: 'slow',
  },
}
