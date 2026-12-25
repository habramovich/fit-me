import { limbs } from '../build'
import type { Exercise, FigureSpec, Pose } from '../types'

// Balance and the back of the legs. Side view facing left: standing on the far leg, a kettlebell in
// the near hand (opposite the standing leg). The body tips forward as the near leg reaches back,
// then returns. Easier: the free hand rests on the back of a chair, with a smaller tip.
const bell = { hand: 'N', hang: 'down' } as const
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: limbs([100, 76], [99, 100], [102, 126], [106, 149], [96, 151]),
  F: limbs([104, 75], [102, 99], [105, 126], [105, 150], [93, 151]),
}
const tipped: Pose = {
  head: [42, 80],
  sh: [64, 86],
  hip: [112, 98],
  N: limbs([65, 110], [66, 132], [137, 104], [160, 110], [162, 121]),
  F: limbs([69, 110], [70, 133], [110, 124], [106, 150], [94, 151]),
}

const figure: FigureSpec = {
  view: 'side',
  props: { bell },
  keyframes: [standing, tipped],
  arrows: [
    [
      { p: [70, 40], q: [40, 68], bend: 10 },
      { p: [120, 140], q: [168, 100], bend: 12 },
    ],
  ],
  labels: ['Tip forward as the back leg reaches back', 'Stand tall again'],
  breath: ['in', 'out'],
  alt: 'Standing on one leg with a kettlebell in the opposite hand, seen from the side; breathing in, the body tips forward with a flat back while the free leg reaches straight back and the bell lowers toward the floor; breathing out, the body returns to standing.',
}

// Easier: the far hand on the top of a chair back in front.
const CHAIR: [number, number] = [0, 117]
const chairStanding: Pose = {
  ...standing,
  F: limbs([75, 56], [50, 62], [105, 126], [105, 150], [93, 151]),
}
const chairTipped: Pose = {
  head: [60, 48],
  sh: [77, 64],
  hip: [112, 98],
  N: limbs([78, 90], [79, 114], [131, 116], [148, 133], [150, 143]),
  F: limbs([62, 84], [50, 62], [110, 124], [106, 150], [94, 151]),
}
const chairFigure: FigureSpec = {
  view: 'side',
  props: { bell, chair: CHAIR },
  keyframes: [chairStanding, chairTipped],
  arrows: [
    [
      { p: [86, 30], q: [64, 40], bend: 8 },
      { p: [120, 140], q: [156, 124], bend: 8 },
    ],
  ],
  labels: ['Tip forward a little, the back leg reaching back', 'Stand tall again'],
  breath: ['in', 'out'],
  alt: 'Standing on one leg with one hand on the back of a chair and a kettlebell in the other hand, seen from the side; breathing in, the body tips forward a little while the free leg reaches back; breathing out, the body returns to standing.',
}

export const singleLegDeadlift: Exercise = {
  id: 'single-leg-deadlift',
  name: 'Single-leg deadlift',
  technique: 'strength',
  worksAreas: ['hamstrings', 'glutes', 'ankles', 'core'],
  loadsAreas: ['lowerBack', 'ankles'],
  equipment: ['kettlebell'],
  level: 'intermediate',
  phases: ['main'],
  position: 'standing',
  intensity: 'moderate',
  tags: ['balance', 'boneLoading'],
  batch: 9,
  caution:
    'Keep a wall or chair within reach and your hips level. Stop if your lower back, not your hips, does the work.',
  standard: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    steps: [
      'Stand on one leg, knee soft, with the kettlebell in the opposite hand. Choose a weight you can control.',
      'Breathe in and tip your body forward from the hips while your free leg reaches straight back, back flat.',
      'Go until you feel a stretch behind the standing leg, the bell hanging under your shoulder.',
      'Breathe out and come back up to standing. Do all the reps, then change sides.',
    ],
    cues: ['Hips level', 'Back leg long', 'Soft standing knee'],
    breathing: 'Breathe in as you tip forward, out as you stand.',
    figure,
    secondsPerRep: 5,
  },
  easier: {
    dose: { kind: 'reps', reps: 6, range: [5, 8], sets: 2, perSide: true },
    equipment: ['kettlebell', 'chair'],
    steps: [
      'Stand behind a sturdy chair and rest one hand on its back. Hold the kettlebell in the other hand.',
      'Stand on the leg on the chair side, knee soft.',
      'Breathe in and tip forward a little from the hips while your free leg reaches back.',
      'Breathe out and stand tall. Do all the reps, then change sides.',
    ],
    cues: ['Hand on the chair', 'Hips level', 'Small tip'],
    breathing: 'Breathe in as you tip forward, out as you stand.',
    figure: chairFigure,
    secondsPerRep: 5,
  },
}
