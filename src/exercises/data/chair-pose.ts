import { SIDE_STANDING, limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Yoga, side view facing left. Sit the hips back and down as if onto a chair, the chest up and the
// arms reaching forward. Easier: a shallow sit with the hands on the thighs. Harder: deeper, arms
// overhead.
const sit: Pose = {
  head: [95, 42],
  sh: [102, 63],
  hip: [120, 108],
  N: limbs([78, 64], [54, 60], [91, 122], [100, 150], [88, 151]),
  F: limbs([82, 62], [58, 58], [96, 122], [105, 150], [93, 151]),
}
const shallow: Pose = {
  head: [92, 38],
  sh: [99, 59],
  hip: [112, 104],
  N: limbs([96, 86], [100, 110], [94, 124], [100, 150], [88, 151]),
  F: limbs([100, 86], [104, 110], [99, 124], [105, 150], [93, 151]),
}
const deep: Pose = {
  head: [90, 52],
  sh: [102, 68],
  hip: [124, 112],
  N: limbs([98, 42], [89, 20], [88, 120], [98, 150], [86, 151]),
  F: limbs([102, 41], [93, 19], [93, 120], [103, 150], [91, 151]),
}

const labels = ['Sit your hips back and down']
const figure: FigureSpec = {
  view: 'side',
  keyframes: [SIDE_STANDING, sit],
  arrows: [[{ p: [134, 86], q: [134, 112], bend: 0 }]],
  labels: [...labels, 'Stand tall'],
  alt: 'Standing seen from the side; the hips sit back and down as if onto a chair, the chest stays up and both arms reach forward.',
}
const easierFigure: FigureSpec = {
  view: 'side',
  keyframes: [SIDE_STANDING, shallow],
  arrows: [[{ p: [132, 84], q: [132, 106], bend: 0 }]],
  labels: ['Sit back a little, hands on the thighs', 'Stand tall'],
  alt: 'Standing seen from the side; the hips sit back a little way with the knees softly bent, the hands resting on the thighs.',
}
const harderFigure: FigureSpec = {
  view: 'side',
  keyframes: [SIDE_STANDING, deep],
  arrows: [[{ p: [136, 88], q: [136, 116], bend: 0 }]],
  labels: ['Sit deeper with the arms overhead', 'Stand tall'],
  alt: 'Standing seen from the side; the hips sit back and deep while both arms reach up overhead in line with the body.',
}

const steps = [
  'Stand with your feet hip-width apart.',
  'Bend your knees and sit your hips back and down, as if onto a chair.',
  'Keep your weight in your heels and your chest lifted, and reach your arms forward.',
  'Hold, then press through your heels to stand.',
]

export const chairPose: Exercise = {
  id: 'chair-pose',
  name: 'Chair pose',
  technique: 'yoga',
  worksAreas: ['quads', 'glutes', 'core', 'shoulders'],
  loadsAreas: ['knees'],
  equipment: ['none'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['boneLoading'],
  batch: 10,
  caution: 'Sit back so your knees stay behind your toes. Go shallower if your knees ache.',
  standard: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: false },
    steps,
    cues: ['Weight in the heels', 'Chest up', 'Knees behind toes'],
    breathing: 'Breathe out as you sit back; slow breaths while you hold.',
    figure,
  },
  easier: {
    dose: { kind: 'time', seconds: 15, range: [10, 20], perSide: false },
    steps: [
      steps[0],
      'Bend your knees only a little and rest your hands on your thighs.',
      'Keep your chest lifted and your weight in your heels.',
      'Hold, then press through your heels to stand.',
    ],
    cues: ['Small bend', 'Hands on thighs', 'Weight in the heels'],
    breathing: 'Slow breaths while you hold.',
    figure: easierFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: false },
    steps: [
      steps[0],
      'Sit your hips back and down, deeper than before.',
      'Reach both arms up overhead, in line with your body.',
      'Hold, then press through your heels to stand.',
    ],
    cues: ['Sit deeper', 'Arms by the ears', 'Ribs down'],
    breathing: 'Slow, steady breaths while you hold.',
    figure: harderFigure,
  },
}
