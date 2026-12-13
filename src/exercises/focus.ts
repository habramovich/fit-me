// Focus sets (spec 013): which exercises suit a body focus. Derived from each exercise's body areas,
// technique and tags; nothing is tagged by hand. `worksAreas` lists the primary area first.
import type { BodyArea, Exercise } from './types'

export type Focus =
  'full' | 'legs' | 'core' | 'back' | 'shoulders' | 'arms' | 'balance' | 'mobility'

export const FOCUS_ORDER: readonly Focus[] = [
  'full',
  'legs',
  'core',
  'back',
  'shoulders',
  'arms',
  'balance',
  'mobility',
]

export const FOCUS_LABEL: Record<Focus, string> = {
  full: 'Full body',
  legs: 'Legs & glutes',
  core: 'Core',
  back: 'Back',
  shoulders: 'Neck & shoulders',
  arms: 'Chest & arms',
  balance: 'Balance',
  mobility: 'Mobility & stretching',
}

/** Lower case, for use inside a sentence. */
export const FOCUS_WORD: Record<Focus, string> = {
  full: 'full body',
  legs: 'legs & glutes',
  core: 'core',
  back: 'back',
  shoulders: 'neck & shoulders',
  arms: 'chest & arms',
  balance: 'balance',
  mobility: 'mobility & stretching',
}

export function isFocus(x: unknown): x is Focus {
  return typeof x === 'string' && (FOCUS_ORDER as readonly string[]).includes(x)
}

/** The body areas of the focuses that are defined by area. */
const AREAS: Partial<Record<Focus, readonly BodyArea[]>> = {
  legs: ['quads', 'hamstrings', 'glutes', 'calves', 'ankles', 'hips'],
  core: ['core'],
  back: ['upperBack', 'lowerBack'],
  shoulders: ['shoulders', 'neck'],
  arms: ['chest', 'arms', 'wrists'],
}

/**
 * How well an exercise suits a focus: 2 fully, 1 partly, 0 not at all. Area focuses: fully when the
 * exercise's first (primary) body area belongs to it, partly when a later one does. Balance: the
 * `balance` tag. Mobility & stretching: Mobility or Stretching technique fully, gentle yoga partly.
 * Full body suits everything fully.
 */
export function focusFit(e: Exercise, focus: Focus): 0 | 1 | 2 {
  switch (focus) {
    case 'full':
      return 2
    case 'balance':
      return e.tags.includes('balance') ? 2 : 0
    case 'mobility':
      if (e.technique === 'mobility' || e.technique === 'stretching') return 2
      return e.technique === 'yoga' && e.intensity === 'gentle' ? 1 : 0
    default: {
      const areas = AREAS[focus] ?? []
      if (areas.includes(e.worksAreas[0])) return 2
      return e.worksAreas.slice(1).some((a) => areas.includes(a)) ? 1 : 0
    }
  }
}

export const fitsFocus = (e: Exercise, focus: Focus): boolean => focusFit(e, focus) > 0

/** The exercises that suit the focus, fully fitting ones first; the order within each group holds. */
export function byFocus<T extends Exercise>(list: readonly T[], focus: Focus): T[] {
  const full: T[] = []
  const partly: T[] = []
  for (const e of list) {
    const fit = focusFit(e, focus)
    if (fit === 2) full.push(e)
    else if (fit === 1) partly.push(e)
  }
  return [...full, ...partly]
}
