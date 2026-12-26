import { estimateSeconds, getExercise } from '../exercises'
import type { SetItem } from './edit'
import { doseOf } from './timed'

/** Estimated minutes for a set's items with their saved amounts. */
export function setMinutes(items: SetItem[]): number {
  const seconds = items.reduce((sum, i) => {
    const e = getExercise(i.exerciseId)
    const v = e?.[i.version]
    return sum + (v ? estimateSeconds({ ...v, dose: doseOf(i, e) }) : 0)
  }, 0)
  return Math.max(1, Math.round(seconds / 60))
}
