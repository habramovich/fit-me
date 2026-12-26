// The order of a session (spec 022): each part goes place by place. Pure; it only reorders, the
// planner chooses the exercises. See specs/022-exercise-order/contracts/ordering.md.
import { STATIONS, stationOf, type Station } from '../exercises/position'
import type { Exercise, Phase, Version, VersionKey } from '../exercises/types'
import type { RoutineId } from '../profile/types'
import { seededRandom } from './random'

export interface Ordered {
  exerciseId: string
  version: VersionKey
  phase: Phase
}

type Library = ReadonlyMap<string, Exercise>

const PHASES: Phase[] = ['warmup', 'main', 'cooldown']

/** Where an item is done; null when its exercise is no longer in the library. */
function stationFor(item: Ordered, byId: Library): Station | null {
  const e = byId.get(item.exerciseId)
  const v = e?.[item.version]
  return e && v ? stationOf(e, v) : null
}

/** Groups by `key`, groups in the order each first appears, order within a group kept. */
function grouped<T, K>(items: readonly T[], key: (item: T) => K): T[] {
  const groups = new Map<K, T[]>()
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item])
  return [...groups.values()].flat()
}

/** One block: exercises of a technique together, stretching last. */
function inBlock<T extends Ordered>(items: readonly T[], byId: Library): T[] {
  const technique = (i: T) => byId.get(i.exerciseId)?.technique
  const byTechnique = grouped(items, technique)
  return [
    ...byTechnique.filter((i) => technique(i) !== 'stretching'),
    ...byTechnique.filter((i) => technique(i) === 'stretching'),
  ]
}

const isCardio = (item: Ordered, byId: Library) => byId.get(item.exerciseId)?.technique === 'cardio'

/** What an exercise is grouped by: cardio together, everything else by place. */
export type Block = Station | 'cardio'

export function blockOf(e: Exercise, v: Version): Block {
  return e.technique === 'cardio' ? 'cardio' : stationOf(e, v)
}

/** At most this many exercises before the main part's cardio, and at least one. */
const BEFORE_CARDIO = 3

/**
 * The main part with its places in `stations` order. Cardio is one block after 1–3 exercises: the
 * first place small enough opens, else the standing one, and any other standing exercises follow
 * the cardio, which is done standing too.
 */
function arrangeMain<T extends Ordered>(
  items: readonly T[],
  stations: readonly Station[],
  byId: Library,
): T[] {
  const known = items.filter((i) => stationFor(i, byId) !== null)
  const unknown = items.filter((i) => stationFor(i, byId) === null)
  const cardio = known.filter((i) => isCardio(i, byId))
  const blocks = stations
    .map((s) => ({
      station: s,
      items: inBlock(
        known.filter((i) => !isCardio(i, byId) && stationFor(i, byId) === s),
        byId,
      ),
    }))
    .filter((b) => b.items.length > 0)
  if (cardio.length === 0 || blocks.length === 0) {
    return [...blocks.flatMap((b) => b.items), ...cardio, ...unknown]
  }
  const opening =
    blocks.find((b) => b.items.length <= BEFORE_CARDIO) ??
    blocks.find((b) => b.station === 'standing') ??
    blocks[0]
  const rest = blocks.filter((b) => b !== opening)
  return [
    ...opening.items.slice(0, BEFORE_CARDIO),
    ...cardio,
    ...opening.items.slice(BEFORE_CARDIO),
    ...rest.filter((b) => b.station === 'standing').flatMap((b) => b.items),
    ...rest.filter((b) => b.station !== 'standing').flatMap((b) => b.items),
    ...unknown,
  ]
}

/**
 * Warm-up or cool-down: the places in the order they first come up, cardio together. A Calm
 * morning's cool-down still ends on a breathing exercise, with that place last.
 */
function arrangeEdge<T extends Ordered>(items: readonly T[], endOnBreath: boolean, byId: Library) {
  const places = grouped(items, (i) => stationFor(i, byId))
  const out = grouped(places, (i) => `${stationFor(i, byId)}|${isCardio(i, byId)}`)
  const breath = endOnBreath
    ? items.find((i) => byId.get(i.exerciseId)?.tags.includes('breathing'))
    : undefined
  if (!breath) return out
  const last = stationFor(breath, byId)
  return [
    ...out.filter((i) => stationFor(i, byId) !== last),
    ...out.filter((i) => stationFor(i, byId) === last && i !== breath),
    breath,
  ]
}

/** The four places in the day's order. */
function shuffled(seed: number): Station[] {
  const random = seededRandom(seed)
  const out = [...STATIONS]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** A new plan's items in the order to do them, parts in session order. */
export function arrange<T extends Ordered>(
  items: readonly T[],
  byId: Library,
  { routine, seed }: { routine: RoutineId; seed: number },
): T[] {
  return PHASES.flatMap((phase) => {
    const part = items.filter((i) => i.phase === phase)
    if (phase === 'main') return arrangeMain(part, shuffled(seed), byId)
    return arrangeEdge(part, routine === 'calm' && phase === 'cooldown', byId)
  })
}

/** Whether no value comes back after another one. */
function contiguous<T>(values: readonly T[]): boolean {
  const runs = values.filter((v, i) => i === 0 || v !== values[i - 1])
  return runs.length === new Set(runs).size
}

/** Whether one part of a session keeps the ordering rules. */
export function followsOrder(phase: Phase, items: readonly Ordered[], byId: Library): boolean {
  const part = items.filter((i) => i.phase === phase && stationFor(i, byId) !== null)
  const places = part.map((i) => stationFor(i, byId)!)
  const cardio = part.map((i) => isCardio(i, byId))
  const count = cardio.filter(Boolean).length
  if (count === 0) return contiguous(places)
  const at = cardio.indexOf(true)
  if (!cardio.slice(at, at + count).every(Boolean)) return false
  if (count === part.length) return true
  if (phase !== 'main') return contiguous(places)
  if (at < 1 || at > BEFORE_CARDIO) return false
  if (contiguous(places)) return true
  // The cardio splits a block: only when no place was small enough to open, and none is standing.
  const others = places.filter((_, i) => !cardio[i])
  return (
    contiguous(others) &&
    !others.includes('standing') &&
    others.every((s) => others.filter((o) => o === s).length > BEFORE_CARDIO)
  )
}

/**
 * Where `item` can go among the other items of its part (`rest`) so the part keeps the order: the
 * index nearest `from`, the earlier one on a tie, or null when there is none.
 */
export function positionFor<T extends Ordered>(
  phase: Phase,
  rest: readonly T[],
  item: T,
  from: number,
  byId: Library,
): number | null {
  const fits = (at: number) =>
    at >= 0 &&
    at <= rest.length &&
    followsOrder(phase, [...rest.slice(0, at), item, ...rest.slice(at)], byId)
  for (let away = 0; away <= rest.length; away++) {
    if (fits(from - away)) return from - away
    if (fits(from + away)) return from + away
  }
  return null
}

/** The main part arranged again, its places in the order they have now (after a removal). */
export function rearrangeMain<T extends Ordered>(items: readonly T[], byId: Library): T[] {
  const main = items.filter((i) => i.phase === 'main')
  const places = main.filter((i) => !isCardio(i, byId)).map((i) => stationFor(i, byId))
  const stations = [...new Set([...places.filter((s) => s !== null), ...STATIONS])]
  return PHASES.flatMap((phase) =>
    phase === 'main' ? arrangeMain(main, stations, byId) : items.filter((i) => i.phase === phase),
  )
}
