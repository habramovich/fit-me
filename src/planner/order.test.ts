import { describe, expect, it } from 'vitest'
import { allExercises, getExercise } from '../exercises'
import { STATIONS, stationOf } from '../exercises/position'
import type { Phase } from '../exercises/types'
import { arrange, blockOf, followsOrder, positionFor } from './order'

const byId = new Map(allExercises.map((e) => [e.id, e]))

const item = (exerciseId: string, phase: Phase = 'main') => ({
  exerciseId,
  version: 'standard' as const,
  phase,
})
const main = (...ids: string[]) => ids.map((id) => item(id))
const ids = (items: { exerciseId: string }[]) => items.map((i) => i.exerciseId)
const station = (i: { exerciseId: string }) => {
  const e = getExercise(i.exerciseId)!
  return stationOf(e, e.standard)
}
/** The values with repeats next to each other removed. */
const runs = <T>(xs: T[]) => xs.filter((x, i) => i === 0 || x !== xs[i - 1])
const inOrder = (items: ReturnType<typeof main>, seed = 1) =>
  arrange(items, byId, { routine: 'strength', seed })

/** Wall, mat, wall, standing, mat. */
const MIXED = main('wall-sit', 'superman', 'wall-push-up', 'goblet-squat', 'glute-bridge')

describe('arrange: blocks by place (022 US1)', () => {
  it('puts each place in one run, keeping every item as it was', () => {
    for (let seed = 0; seed < 30; seed++) {
      const out = inOrder(MIXED, seed)
      const places = out.map(station)
      expect(runs(places)).toHaveLength(new Set(places).size)
      expect(out).toHaveLength(MIXED.length)
      for (const i of MIXED) expect(out).toContain(i)
    }
  })

  it('keeps each technique together in a block, with stretching last', () => {
    const out = inOrder(
      main(
        'hamstring-stretch',
        'goblet-squat',
        'forward-fold',
        'side-lunge-stretch',
        'kettlebell-curl',
      ),
    )
    expect(ids(out)).toEqual([
      'goblet-squat',
      'kettlebell-curl',
      'forward-fold',
      'hamstring-stretch',
      'side-lunge-stretch',
    ])
  })

  it('gives the same order for the same seed, and varies which place comes first', () => {
    expect(ids(inOrder(MIXED, 7))).toEqual(ids(inOrder(MIXED, 7)))
    const first = new Set(Array.from({ length: 30 }, (_, seed) => station(inOrder(MIXED, seed)[0])))
    expect(first.size).toBeGreaterThan(1)
    for (const s of first) expect(STATIONS).toContain(s)
  })

  it('is checked by followsOrder', () => {
    expect(followsOrder('main', MIXED, byId)).toBe(false)
    for (let seed = 0; seed < 30; seed++) {
      expect(followsOrder('main', inOrder(MIXED, seed), byId)).toBe(true)
    }
  })

  it('copes with an exercise that is no longer in the library', () => {
    const items = [item('retired-move'), ...MIXED]
    expect(inOrder(items)).toHaveLength(items.length)
    expect(() => followsOrder('main', items, byId)).not.toThrow()
  })

  it('returns the parts in session order', () => {
    const items = [item('superman'), item('childs-pose', 'cooldown'), item('hip-circles', 'warmup')]
    expect(inOrder(items).map((i) => i.phase)).toEqual(['warmup', 'main', 'cooldown'])
  })
})

describe('arrange: cardio is one block, after a start (022 US3)', () => {
  const CARDIO = ['march-in-place', 'step-jacks']
  const CHAIR = ['sit-to-stand', 'chair-dip']
  const WALL = ['wall-sit', 'wall-push-up', 'split-squat', 'calf-raises']
  const MAT = ['glute-bridge', 'superman', 'bird-dog', 'dead-bug']
  const STANDING = [
    'goblet-squat',
    'kettlebell-curl',
    'kettlebell-press',
    'kettlebell-swing',
    'suitcase-carry',
  ]
  const seeds = Array.from({ length: 30 }, (_, i) => i)
  const cardioAt = (items: { exerciseId: string }[]) =>
    items.flatMap((i, at) => (CARDIO.includes(i.exerciseId) ? [at] : []))
  const follows = (...list: string[]) => followsOrder('main', main(...list), byId)

  it('puts the cardio together, after two chair or wall exercises', () => {
    const items = main(CARDIO[0], ...CHAIR, CARDIO[1], WALL[0], WALL[1])
    for (const seed of seeds) {
      const out = inOrder(items, seed)
      expect(cardioAt(out)).toEqual([2, 3])
      expect(followsOrder('main', out, byId)).toBe(true)
    }
  })

  it('opens with a place of up to three, even when a bigger one comes first in the day', () => {
    for (const seed of seeds) {
      const out = inOrder(main(...MAT, CARDIO[0], WALL[0]), seed)
      expect(ids(out).slice(0, 2)).toEqual([WALL[0], CARDIO[0]])
    }
  })

  it('goes to the other standing exercises straight after the cardio', () => {
    for (const seed of seeds) {
      const out = inOrder(main(...MAT, ...STANDING.slice(0, 4), ...CHAIR, CARDIO[0]), seed)
      expect(out.map(station).slice(0, 7)).toEqual([
        'chair',
        'chair',
        'standing',
        'standing',
        'standing',
        'standing',
        'standing',
      ])
      expect(cardioAt(out)).toEqual([2])
    }
  })

  it('splits a long standing block after three exercises', () => {
    const out = inOrder(main(...STANDING, CARDIO[0]))
    expect(cardioAt(out)).toEqual([3])
    expect(followsOrder('main', out, byId)).toBe(true)
  })

  it('splits another block only when nothing smaller or standing can open', () => {
    for (const seed of seeds) {
      const out = inOrder(main(...MAT, ...WALL, CARDIO[0]), seed)
      expect(cardioAt(out)).toEqual([3])
      expect(followsOrder('main', out, byId)).toBe(true)
    }
  })

  it('keeps the picked order when there is only cardio', () => {
    const only = main(CARDIO[1], CARDIO[0])
    expect(ids(inOrder(only))).toEqual(ids(only))
    expect(followsOrder('main', only, byId)).toBe(true)
  })

  it('rejects cardio out of place', () => {
    expect(follows(CARDIO[0], CHAIR[0])).toBe(false)
    expect(follows(...STANDING.slice(0, 4), CARDIO[0])).toBe(false)
    expect(follows(CHAIR[0], CARDIO[0], CHAIR[1], CARDIO[1])).toBe(false)
    // A split block while another place has three or fewer.
    expect(follows(...MAT.slice(0, 3), CARDIO[0], MAT[3], WALL[0])).toBe(false)
    // The only place, and longer than three: splitting it is what arrange does.
    expect(follows(...MAT.slice(0, 3), CARDIO[0], MAT[3])).toBe(true)
    expect(follows(...MAT.slice(0, 3), CARDIO[0], MAT[3], ...WALL)).toBe(true)
  })
})

describe('positionFor: where a changed exercise goes (022 US4)', () => {
  const at = (rest: string[], id: string, from: number) =>
    positionFor('main', main(...rest), item(id), from, byId)

  it('names the block an exercise belongs to', () => {
    const block = (id: string) => blockOf(getExercise(id)!, getExercise(id)!.standard)
    expect(block('march-in-place')).toBe('cardio')
    expect(block('goblet-squat')).toBe('standing')
    expect(block('wall-sit')).toBe('wall')
  })

  it('stays where it was when the place is the same', () => {
    expect(at(['wall-sit', 'glute-bridge', 'superman'], 'wall-push-up', 0)).toBe(0)
  })

  it('moves next to its own place', () => {
    expect(at(['wall-sit', 'glute-bridge', 'superman'], 'bird-dog', 0)).toBe(1)
  })

  it('goes between two blocks when its place is new', () => {
    const rest = ['wall-sit', 'wall-push-up', 'glute-bridge', 'superman']
    expect(at(rest, 'sit-to-stand', 1)).toBe(0)
    expect(at(rest, 'sit-to-stand', 3)).toBe(2)
  })

  it('has no place when every one would break the order', () => {
    const rest = ['march-in-place', 'goblet-squat', 'wall-sit', 'wall-push-up']
    expect(at(rest, 'split-squat', 0)).toBeNull()
  })
})

describe('arrange: warm-up and cool-down (022 US5)', () => {
  const part = (phase: Phase, ...list: string[]) => list.map((id) => item(id, phase))
  const arranged = (routine: 'calm' | 'strength', items: ReturnType<typeof part>) =>
    ids(arrange(items, byId, { routine, seed: 1 }))

  it('keeps the places in the order they first come up', () => {
    const items = part('warmup', 'hip-circles', 'pelvic-tilts', 'shoulder-rolls', 'bird-dog')
    expect(arranged('strength', items)).toEqual([
      'hip-circles',
      'shoulder-rolls',
      'pelvic-tilts',
      'bird-dog',
    ])
    expect(followsOrder('warmup', items, byId)).toBe(false)
  })

  it('puts two cardio exercises next to each other', () => {
    const items = part('warmup', 'march-in-place', 'hip-circles', 'step-touch')
    expect(arranged('strength', items)).toEqual(['march-in-place', 'step-touch', 'hip-circles'])
    expect(followsOrder('warmup', items, byId)).toBe(false)
  })

  it('ends a Calm morning on its first breathing exercise, with that place last', () => {
    const items = part('cooldown', 'childs-pose', 'broadening-the-chest', 'figure-four')
    expect(arranged('calm', items)).toEqual(['broadening-the-chest', 'figure-four', 'childs-pose'])
    expect(arranged('strength', items)).toEqual([
      'childs-pose',
      'figure-four',
      'broadening-the-chest',
    ])
  })
})
