import { FRONT_STANDING, limbs, withPose } from '../build'
import type { Exercise, FigureSpec, Point, Pose } from '../types'

// Core and grip: one kettlebell carried at the side while marching on the spot. Front view; the
// bell hangs in the figure's right hand (N, drawn on the viewer's left). The body stays upright and
// the shoulders level: the trunk works so as not to lean toward the bell.
const bell = { hand: 'N', hang: 'down' } as const
const bellArm: [Point, Point] = [
  [106, 74],
  [101, 98],
]
const freeArm: [Point, Point] = [
  [145, 73],
  [149, 96],
]

const standing: Pose = withPose(FRONT_STANDING, {
  N: limbs(...bellArm, [118, 122], [116, 150], [106, 151]),
  F: limbs(...freeArm, [132, 122], [134, 150], [144, 151]),
})
const tall: Pose = withPose(standing, { head: [125, 24], sh: [125, 47] })
const nearUp: Pose = withPose(standing, {
  N: limbs(...bellArm, [117, 106], [118, 130], [109, 133]),
})
const farUp: Pose = withPose(standing, {
  F: limbs(...freeArm, [133, 106], [132, 130], [141, 133]),
})

const figure: FigureSpec = {
  view: 'front',
  props: { bell },
  keyframes: [nearUp, farUp],
  arrows: [[{ p: [156, 128], q: [156, 108], bend: 0 }], [{ p: [90, 128], q: [90, 108], bend: 0 }]],
  labels: ['Change legs; stay tall, shoulders level', 'And again; don’t lean toward the bell'],
  alt: 'Seen from the front, marching slowly on the spot with a kettlebell hanging in one hand at the side; the knees lift in turn while the body stays upright and the shoulders level.',
}

const holdFigure: FigureSpec = {
  view: 'front',
  props: { bell },
  keyframes: [standing, tall],
  arrows: [[{ p: [160, 40], q: [160, 24], bend: 0 }]],
  labels: ['Stand tall, shoulders level', 'Hold and breathe'],
  alt: 'Seen from the front, standing tall and still with a kettlebell hanging in one hand at the side, the shoulders level and the body upright.',
}

const pauseFigure: FigureSpec = {
  ...figure,
  labels: ['Lift the other knee and pause', 'Lift the knee and pause; stay level'],
  alt: 'Seen from the front, marching slowly on the spot with a kettlebell hanging in one hand at the side, pausing on one foot at each step while the body stays upright and the shoulders level.',
}

export const suitcaseCarry: Exercise = {
  id: 'suitcase-carry',
  name: 'Suitcase carry',
  technique: 'strength',
  worksAreas: ['core', 'upperBack', 'arms', 'glutes'],
  loadsAreas: ['lowerBack'],
  equipment: ['kettlebell'],
  level: 'beginner',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: [],
  batch: 9,
  caution: 'Stay upright; don’t lean toward the bell. Put it down when your grip starts to fade.',
  standard: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: [
      'Stand tall with the kettlebell in one hand at your side, arm long. Choose a weight you can hold with good form.',
      'March slowly on the spot, lifting each knee a little.',
      'Keep your shoulders level and your body upright: don’t lean toward the bell or away from it.',
      'When the time is up, put the bell down, change hands and march again.',
    ],
    cues: ['Tall and level', 'Slow steps', 'Firm grip'],
    breathing: 'Breathe steadily as you march; don’t hold your breath.',
    figure,
    pace: 'slow',
  },
  easier: {
    dose: { kind: 'time', seconds: 20, range: [15, 30], perSide: true },
    steps: [
      'Stand tall with the kettlebell in one hand at your side, arm long.',
      'Hold still: shoulders level, body upright, belly firm.',
      'When the time is up, put the bell down, change hands and hold again.',
    ],
    cues: ['Tall and level', 'Belly firm', 'Firm grip'],
    breathing: 'Breathe steadily while you hold; don’t hold your breath.',
    figure: holdFigure,
  },
  harder: {
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: [
      'Stand tall with the kettlebell in one hand at your side, arm long.',
      'March slowly on the spot, pausing for two seconds on one foot at each step.',
      'Keep your shoulders level and your body upright the whole time.',
      'When the time is up, put the bell down, change hands and march again.',
    ],
    cues: ['Pause on one foot', 'Tall and level', 'Firm grip'],
    breathing: 'Breathe steadily as you march and pause; don’t hold your breath.',
    figure: pauseFigure,
    pace: 'slow',
  },
}
