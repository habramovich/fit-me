// Doing a repetition exercise by time (021): which versions can be, and how a set item's two
// times become one timed amount. Pure. Everything that reads a set item's amount uses `doseOf`.
import { paceOf } from '../exercises'
import type { Dose, Exercise, Version } from '../exercises/types'
import type { SetItem, Timed } from './edit'

export const TIMED_LIMITS = { min: 10, max: 300, step: 5 }

/**
 * A slow movement between exactly two positions, counted in plain repetitions. A count with a
 * note ("each direction") is a movement around something, which can't be held.
 */
export function canTime(exercise: Exercise, version: Version): boolean {
  return (
    version.dose.kind === 'reps' &&
    !version.dose.repsNote &&
    version.figure.keyframes.length === 2 &&
    !version.figure.ring &&
    paceOf(exercise, version) === 'slow'
  )
}

/**
 * The first position of most strength moves is only the start (lying flat before a bridge), so it
 * gets less time.
 */
export function startingTimes(exercise: Exercise): Timed {
  return exercise.technique === 'strength' ? { first: 10, second: 20 } : { first: 30, second: 30 }
}

const isSeconds = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0

/**
 * The amount to show, measure and play: one timed dose with a switching point for a timed item
 * that qualifies, else the item's own dose (the same object).
 */
export function doseOf(item: SetItem, exercise: Exercise | undefined): Dose {
  const { timed, dose } = item
  const version = exercise?.[item.version]
  if (!exercise || !version || !timed || !canTime(exercise, version)) return dose
  if (!isSeconds(timed.first) || !isSeconds(timed.second)) return dose
  return {
    kind: 'time',
    seconds: timed.first + timed.second,
    switchAt: timed.first,
    range: dose.range,
    perSide: dose.perSide,
  }
}

/** The items with item `index` made timed, or counted again (`null`). */
export function withTimed(items: SetItem[], index: number, timed: Timed | null): SetItem[] {
  if (!items[index]) return items
  return items.map((item, i) => {
    if (i !== index) return item
    const next = { ...item }
    // The field is removed, never set to undefined: the database refuses that.
    if (timed) next.timed = timed
    else delete next.timed
    return next
  })
}

/** One step up or down for one position, on the 5-second grid and inside the limits. */
export function stepTimed(timed: Timed, which: keyof Timed, delta: 1 | -1): Timed {
  const { min, max, step } = TIMED_LIMITS
  const value = timed[which]
  const snapped =
    delta > 0 ? Math.floor(value / step) * step + step : Math.ceil(value / step) * step - step
  const next = Math.min(max, Math.max(min, snapped))
  return next === value ? timed : { ...timed, [which]: next }
}
