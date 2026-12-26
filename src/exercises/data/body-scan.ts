import { limbs } from '../build'
import type { Exercise, FigureSpec, Limbs, Pose } from '../types'

// Relaxation, side view, lying on the back. From knees bent, the legs slide long and the body rests
// while attention moves from the feet to the face. Easier: the knees stay bent.
const lying = (n: Limbs, f: Limbs): Pose => ({
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: n,
  F: f,
})
const bent = lying(
  limbs([90, 145], [116, 147], [152, 102], [168, 146], [186, 148]),
  limbs([88, 143], [114, 145], [148, 102], [162, 146], [180, 148]),
)
const long = lying(
  limbs([92, 147], [120, 149], [164, 144], [206, 146], [209, 134]),
  limbs([90, 143], [118, 144], [162, 141], [204, 143], [207, 131]),
)
const onBelly = lying(
  limbs([92, 146], [105, 124], [152, 102], [168, 146], [186, 148]),
  limbs([90, 144], [103, 122], [148, 102], [162, 146], [180, 148]),
)

const figure: FigureSpec = {
  view: 'side',
  keyframes: [bent, long],
  arrows: [[{ p: [170, 100], q: [198, 126], bend: -8 }]],
  labels: ['Let your legs slide long and rest', 'Roll to your side to get up'],
  nose: 'up',
  alt: 'Lying on the back seen from the side; the legs slide long and the arms rest a little away from the sides.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [onBelly, bent],
  arrows: [[{ p: [104, 96], q: [128, 122], bend: -8 }]],
  labels: ['Let your arms rest by your sides', 'Roll to your side to get up'],
  nose: 'up',
  alt: 'Lying on the back with knees bent and feet down, seen from the side; the arms move from the belly to rest by the sides.',
}

const steps = [
  'Lie on your back, legs long, arms a little away from your sides, and close your eyes.',
  'Notice your feet and let them grow heavy, then your calves, knees and thighs.',
  'Move on to your hips, belly, chest and back, then your hands, arms and shoulders.',
  'Soften your neck, jaw, eyes and forehead. Rest, then roll to one side to get up.',
]
const breathing = 'Breathe naturally; with each breath out, let the part you are noticing soften.'

export const bodyScan: Exercise = {
  id: 'body-scan',
  name: 'Body-scan relaxation',
  technique: 'yoga',
  worksAreas: ['lowerBack', 'neck', 'shoulders', 'hips'],
  loadsAreas: [],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['cooldown'],
  position: 'lying',
  intensity: 'gentle',
  tags: ['breathing'],
  batch: 11,
  caution:
    'Put a pillow under your knees if your lower back feels tight. Roll to your side to get up.',
  standard: {
    dose: { kind: 'time', seconds: 120, range: [60, 300], perSide: false },
    steps,
    cues: ['Feet to face', 'Heavy and soft', 'Breathe naturally'],
    breathing,
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 120, range: [60, 300], perSide: false },
    steps: [
      'Lie on your back, knees bent, feet down, hands on your belly, and close your eyes.',
      steps[1],
      'Move on to your hips, belly, chest and back, then let your arms rest by your sides.',
      steps[3],
    ],
    cues: ['Knees can rest together', 'Feet to face', 'Breathe naturally'],
    breathing,
    figure: easierFigure,
  },
}
