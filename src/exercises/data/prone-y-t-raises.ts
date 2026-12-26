import { limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Upper-back strength lying face down (head left). One repetition is a Y (arms long forward) and a
// T (arms out to the sides: they point at the viewer, so they are drawn short).
const down: Pose = {
  head: [44, 140],
  sh: [68, 140],
  hip: [126, 141],
  N: limbs([40, 146], [13, 149], [168, 144], [210, 146], [220, 150]),
  F: limbs([42, 144], [15, 146], [166, 142], [208, 144], [218, 148]),
}
const yUp = withPose(down, {
  head: [46, 129],
  sh: [70, 132],
  ctrl: [98, 141],
  N: limbs([43, 120], [16, 108], down.N.kn, down.N.an, down.N.to),
  F: limbs([45, 118], [18, 105], down.F.kn, down.F.an, down.F.to),
})
const tUp = withPose(yUp, {
  N: limbs([76, 118], [82, 105], down.N.kn, down.N.an, down.N.to),
  F: limbs([68, 117], [70, 103], down.F.kn, down.F.an, down.F.to),
})

const up = (from: number, to: number) => ({
  p: [from, 138] as [number, number],
  q: [from, to] as [number, number],
  bend: 0,
})
const lower = (from: number, to: number) => ({
  p: [from, to] as [number, number],
  q: [from, 138] as [number, number],
  bend: 0,
})

const figure: FigureSpec = {
  view: 'side',
  keyframes: [down, yUp, down, tUp],
  arrows: [[up(8, 102)], [lower(8, 102)], [up(98, 108)], [lower(98, 108)]],
  labels: ['Lift into a Y', 'Lower', 'Lift into a T', 'Lower'],
  breath: ['out', 'in', 'out', 'in'],
  nose: 'down',
  alt: 'Lying face down, seen from the side; the chest and straight arms lift in front into a Y shape and lower, then the arms lift out to the sides into a T shape and lower.',
}

const paused: FigureSpec = { ...figure, holdShare: 0.5 }

// Easier: the forehead stays down and only the arms lift.
const yArms = withPose(down, {
  N: limbs([41, 129], [15, 117], down.N.kn, down.N.an, down.N.to),
  F: limbs([43, 127], [17, 114], down.F.kn, down.F.an, down.F.to),
})
const tArms = withPose(down, {
  N: limbs([76, 128], [86, 118], down.N.kn, down.N.an, down.N.to),
  F: limbs([68, 126], [72, 115], down.F.kn, down.F.an, down.F.to),
})
const armsOnly: FigureSpec = {
  ...figure,
  keyframes: [down, yArms, down, tArms],
  alt: 'Lying face down with the forehead resting, seen from the side; the arms lift in front in a Y shape and lower, then lift out to the sides in a T shape and lower.',
}

const steps = [
  'Lie face down, forehead on a small towel, arms long beyond your head.',
  'Y: with your arms wider than your shoulders, thumbs up, lift your arms and chest a little, then lower.',
  'T: move your arms straight out to the sides, lift them and your chest a little, then lower.',
  'One Y and one T make one repetition.',
]

export const proneYTRaises: Exercise = {
  id: 'prone-y-t-raises',
  name: 'Prone Y and T raises',
  technique: 'strength',
  worksAreas: ['upperBack', 'shoulders'],
  loadsAreas: ['lowerBack', 'shoulders'],
  equipment: ['mat'],
  level: 'beginner',
  phases: ['main'],
  position: 'lying',
  intensity: 'moderate',
  tags: [],
  batch: 12,
  caution:
    'Keep your neck long and eyes on the mat. Make the lifts small, and rest if your lower back pinches.',
  standard: {
    dose: { kind: 'reps', reps: 5, range: [4, 8], sets: 2, perSide: false },
    steps,
    cues: ['Shoulder blades down and back', 'Small lift', 'Neck long'],
    breathing: 'Breathe out as you lift, in as you lower.',
    figure,
    secondsPerRep: 8,
  },
  easier: {
    dose: { kind: 'reps', reps: 4, range: [3, 6], sets: 1, perSide: false },
    steps: [
      steps[0],
      'Keep your forehead resting and lift only your arms, first in a Y, then out to the sides in a T.',
      'Lower slowly after each shape.',
    ],
    cues: ['Arms only', 'Forehead rests', 'Small lift'],
    breathing: 'Breathe out as you lift, in as you lower.',
    figure: armsOnly,
    secondsPerRep: 8,
  },
  harder: {
    dose: { kind: 'reps', reps: 6, range: [4, 8], sets: 2, perSide: false },
    steps: [steps[0], steps[1], steps[2], 'Hold each lift for a slow breath before lowering.'],
    cues: ['Hold each lift', 'Shoulder blades down and back', 'Neck long'],
    breathing: 'Breathe out as you lift, breathe once while holding, lower on the next breath.',
    figure: paused,
    secondsPerRep: 12,
  },
}
