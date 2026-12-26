// Planning by position (spec 019): where each exercise version is done. Worked out from the
// version's position and equipment; nothing is tagged by hand.
import type { Exercise, Version } from './types'

export type Place = 'standing' | 'chair' | 'mat'
export type PositionChoice = 'any' | Place

export const POSITION_ORDER: readonly PositionChoice[] = ['any', 'standing', 'chair', 'mat']

export const POSITION_LABEL: Record<PositionChoice, string> = {
  any: 'Any position',
  standing: 'Standing only',
  chair: 'Chair only',
  mat: 'Mat only',
}

/** Lower case, for use inside a sentence. */
export const POSITION_WORD: Record<PositionChoice, string> = {
  any: 'any position',
  standing: 'standing only',
  chair: 'chair only',
  mat: 'mat only',
}

export function isPositionChoice(x: unknown): x is PositionChoice {
  return typeof x === 'string' && (POSITION_ORDER as readonly string[]).includes(x)
}

/** Sitting on the floor counts as mat: a seated version that needs a mat isn't done on a chair. */
export function placeOf(e: Exercise, v: Version): Place {
  const position = v.position ?? e.position
  if (position === 'standing') return 'standing'
  if (position === 'seated') return (v.equipment ?? e.equipment).includes('mat') ? 'mat' : 'chair'
  return 'mat'
}

/** A place for ordering a session (022): finer than `Place`, the wall counts on its own. */
export type Station = 'standing' | 'wall' | 'chair' | 'mat'

export const STATIONS: readonly Station[] = ['standing', 'wall', 'chair', 'mat']

/** The floor first, then a wall, then a chair; anything else is standing. */
export function stationOf(e: Exercise, v: Version): Station {
  const place = placeOf(e, v)
  if (place === 'mat') return 'mat'
  const equipment = v.equipment ?? e.equipment
  if (equipment.includes('wall')) return 'wall'
  return equipment.includes('chair') || place === 'chair' ? 'chair' : 'standing'
}
