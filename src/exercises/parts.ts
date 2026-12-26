// Which parts of a session a person can pick an exercise for (spec 022). Cardio is never offered
// for the cool-down; a pick made before is ignored.
import type { Exercise, Phase } from './types'

const PARTS: Phase[] = ['warmup', 'main', 'cooldown']

export function offeredParts(e: Exercise): Phase[] {
  return e.technique === 'cardio' ? PARTS.filter((p) => p !== 'cooldown') : [...PARTS]
}

/** The person's picks that count, or undefined when there are none. */
export function pickedParts(
  e: Exercise,
  phasePrefs: Readonly<Record<string, Phase[]>>,
): Phase[] | undefined {
  const offered = offeredParts(e)
  const picks = phasePrefs[e.id]?.filter((p) => offered.includes(p))
  return picks && picks.length > 0 ? picks : undefined
}
