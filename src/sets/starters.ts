// Starter sets (spec 013 US2): ready-made, hand-picked sets, one for each body focus and one for a
// kettlebell. They are content like the exercise library: fixed, reviewed by the owner, validated by
// `starters.test.ts`. "Add to my sets" copies one into the person's own sets.
import { getExercise } from '../exercises'
import type { Focus } from '../exercises/focus'
import type { BodyArea, Dose, Equipment, Phase, VersionKey } from '../exercises/types'
import type { Profile } from '../profile/types'
import type { SetItem } from './edit'

export interface StarterSet {
  id: string
  name: string
  /** One line under the name. */
  blurb: string
  /** The focus every main exercise fits; null for the kettlebell set. */
  focus: Exclude<Focus, 'full'> | null
  /** Equipment beyond mat, chair and wall. */
  needs: Equipment[]
  items: SetItem[]
}

/** The person's amounts for an item; anything left out stays as the exercise recommends. */
interface Amount {
  reps?: number
  sets?: number
  seconds?: number
}

function item(
  exerciseId: string,
  phase: Phase,
  version: VersionKey = 'standard',
  amount: Amount = {},
): SetItem {
  const dose: Dose = { ...getExercise(exerciseId)![version]!.dose }
  if (dose.kind === 'reps') {
    if (amount.reps !== undefined) dose.reps = amount.reps
    if (amount.sets !== undefined) dose.sets = amount.sets
  } else if (amount.seconds !== undefined) dose.seconds = amount.seconds
  return { exerciseId, version, phase, dose }
}

const w = (id: string, amount?: Amount) => item(id, 'warmup', 'standard', amount)
const m = (id: string, amount?: Amount) => item(id, 'main', 'standard', amount)
const c = (id: string, amount?: Amount) => item(id, 'cooldown', 'standard', amount)

export const STARTER_SETS: StarterSet[] = [
  {
    id: 'legs',
    name: 'Legs & glutes starter',
    blurb: 'Squats, lunges and bridges for strong legs, with gentle stretches to finish.',
    focus: 'legs',
    needs: [],
    items: [
      w('hip-circles'),
      w('calf-raises'),
      m('sit-to-stand'),
      m('split-squat'),
      m('glute-bridge'),
      m('wall-sit'),
      m('side-lying-leg-lifts'),
      c('hamstring-stretch'),
      c('standing-thigh-stretch'),
      c('calf-stretch'),
      c('figure-four'),
    ],
  },
  {
    id: 'core',
    name: 'Core starter',
    blurb: 'Steady, back-friendly core work: dead bug, bird dog, planks.',
    focus: 'core',
    needs: [],
    items: [
      w('pelvic-tilts'),
      w('cat-cow'),
      m('dead-bug'),
      m('bird-dog'),
      m('plank'),
      m('side-plank'),
      m('seated-side-bend'),
      c('childs-pose'),
      c('supine-twist'),
      c('knee-to-chest'),
    ],
  },
  {
    id: 'back',
    name: 'Back starter',
    blurb: 'Strengthen the muscles along your spine and open the upper back.',
    focus: 'back',
    needs: [],
    items: [
      w('pelvic-tilts'),
      w('cat-cow'),
      w('shoulder-rotations'),
      m('superman'),
      m('prone-w-raises'),
      m('bird-dog'),
      m('sphinx'),
      m('upper-back-hug'),
      c('childs-pose'),
      c('supine-twist'),
      c('knee-to-chest'),
    ],
  },
  {
    id: 'shoulders',
    name: 'Neck & shoulders starter',
    blurb: 'Loosen and strengthen the neck and shoulders, good after a day at a desk.',
    focus: 'shoulders',
    needs: [],
    items: [
      w('shoulder-rolls'),
      w('chin-tucks'),
      w('shoulder-rotations'),
      m('wall-angels'),
      m('downward-dog'),
      m('circling-arms'),
      m('rowing-the-boat'),
      m('twist-and-swing-arms'),
      m('flying-wild-goose'),
      m('prone-w-raises'),
      c('neck-side-stretch'),
      c('cross-body-shoulder-stretch'),
      c('puppy-pose'),
    ],
  },
  {
    id: 'arms',
    name: 'Chest & arms starter',
    blurb: 'Push-ups from the wall to the floor, dips and chest openers.',
    focus: 'arms',
    needs: [],
    items: [
      w('wrist-warm-up'),
      w('shoulder-rolls'),
      m('wall-push-up', { sets: 3 }),
      item('push-up', 'main', 'easier'),
      m('chair-dip'),
      m('broadening-the-chest'),
      m('spreading-the-wings'),
      c('chest-opener'),
      c('cross-body-shoulder-stretch'),
      c('puppy-pose'),
    ],
  },
  {
    id: 'balance',
    name: 'Balance starter',
    blurb: 'Slow standing poses and tai chi that train steadiness.',
    focus: 'balance',
    needs: [],
    items: [
      w('ankle-circles'),
      w('hip-circles'),
      m('tree-pose'),
      m('single-leg-balance'),
      m('golden-rooster'),
      m('warrior-two'),
      m('tai-chi-commencement'),
      m('wave-hands-like-clouds'),
      m('brush-knee-and-push'),
      m('playing-with-waves'),
      c('calf-stretch'),
      c('forward-fold'),
    ],
  },
  {
    id: 'mobility',
    name: 'Mobility & stretching starter',
    blurb: 'A calm, whole-body stretch for stiff mornings or the end of the day.',
    focus: 'mobility',
    needs: [],
    items: [
      w('hip-circles'),
      w('shoulder-rotations'),
      w('standing-torso-twist'),
      w('cat-cow'),
      m('standing-side-stretch'),
      m('side-lunge-stretch'),
      m('hamstring-stretch'),
      m('standing-thigh-stretch'),
      m('calf-stretch'),
      m('cross-body-shoulder-stretch'),
      m('neck-side-stretch'),
      m('seated-spinal-twist'),
      m('upper-back-hug'),
      c('childs-pose'),
      c('butterfly'),
      c('knee-to-chest'),
      c('supine-twist'),
    ],
  },
  {
    id: 'kettlebell',
    name: 'Kettlebell basics',
    blurb: 'The first six kettlebell moves: hinge, squat, row, press and swing.',
    focus: null,
    needs: ['kettlebell'],
    items: [
      w('kettlebell-halo'),
      w('hip-circles'),
      m('kettlebell-deadlift'),
      m('goblet-squat'),
      m('kettlebell-row'),
      m('kettlebell-press'),
      item('kettlebell-swing', 'main', 'easier'),
      c('hamstring-stretch'),
      c('chest-opener'),
      c('childs-pose'),
    ],
  },
]

export const getStarter = (id: string): StarterSet | undefined =>
  STARTER_SETS.find((s) => s.id === id)

/** Whether the set needs a kettlebell the profile doesn't have. */
export const missingKettlebell = (s: StarterSet, profile: Pick<Profile, 'equipment'>): boolean =>
  s.needs.includes('kettlebell') && !profile.equipment.includes('kettlebell')

/** The areas the person avoids that some exercise in the set loads (empty when none). */
export function avoidedAreas(s: StarterSet, profile: Pick<Profile, 'avoidAreas'>): BodyArea[] {
  const loaded = new Set<BodyArea>()
  for (const i of s.items) {
    for (const a of getExercise(i.exerciseId)?.loadsAreas ?? []) loaded.add(a)
  }
  return profile.avoidAreas.filter((a) => loaded.has(a))
}
