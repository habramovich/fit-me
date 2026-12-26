import { describe, expect, it } from 'vitest'
import { allExercises, getExercise, paceOf } from '../exercises'
import type { Dose, Exercise, VersionKey } from '../exercises/types'
import type { SetItem } from './edit'
import { setMinutes } from './minutes'
import { canTime, doseOf, startingTimes, stepTimed, withTimed } from './timed'

const ex = (id: string): Exercise => getExercise(id)!
const can = (id: string, version: VersionKey = 'standard') => canTime(ex(id), ex(id)[version]!)

const item = (exerciseId: string, more: Partial<SetItem> = {}): SetItem => ({
  exerciseId,
  version: 'standard',
  phase: 'main',
  dose: ex(exerciseId).standard.dose,
  ...more,
})

const lunge = (timed?: unknown): SetItem =>
  item('low-lunge-hamstring', timed === undefined ? {} : { timed: timed as SetItem['timed'] })

describe('canTime (021)', () => {
  it('accepts slow movements between two positions', () => {
    for (const id of ['low-lunge-hamstring', 'glute-bridge', 'bird-dog'])
      expect(can(id), id).toBe(true)
  })

  it('leaves out swings, circles and timed exercises', () => {
    for (const id of ['kettlebell-swing', 'hip-circles', 'around-the-world', 'plank'])
      expect(can(id), id).toBe(false)
  })

  it('goes by the version', () => {
    expect(can('half-get-up', 'standard')).toBe(false)
    expect(can('half-get-up', 'easier')).toBe(true)
  })

  it('accepts only counted, two-pose, slow versions', () => {
    let count = 0
    for (const e of allExercises) {
      for (const v of [e.standard, e.easier, e.harder]) {
        if (!v || !canTime(e, v)) continue
        count++
        expect(v.dose.kind, e.id).toBe('reps')
        expect((v.dose as Extract<Dose, { kind: 'reps' }>).repsNote, e.id).toBeUndefined()
        expect(v.figure.keyframes, e.id).toHaveLength(2)
        expect(v.figure.ring, e.id).toBeUndefined()
        expect(paceOf(e, v), e.id).toBe('slow')
      }
    }
    expect(count).toBeGreaterThan(37)
  })
})

describe('startingTimes (021)', () => {
  it('gives strength moves a short first position', () => {
    expect(startingTimes(ex('glute-bridge'))).toEqual({ first: 10, second: 20 })
    expect(startingTimes(ex('low-lunge-hamstring'))).toEqual({ first: 30, second: 30 })
  })
})

describe('doseOf (021)', () => {
  it('makes one timed amount with a switching point', () => {
    const i = lunge({ first: 30, second: 45 })
    expect(doseOf(i, ex(i.exerciseId))).toEqual({
      kind: 'time',
      seconds: 75,
      switchAt: 30,
      range: [4, 8],
      perSide: true,
    })
  })

  it('gives the item’s own dose when it isn’t timed', () => {
    const i = lunge()
    expect(doseOf(i, ex(i.exerciseId))).toBe(i.dose)
  })

  it('falls back to the item’s own dose when timing can’t apply', () => {
    const times = { first: 30, second: 45 }
    const unfit = item('kettlebell-swing', { timed: times })
    expect(doseOf(unfit, ex(unfit.exerciseId))).toBe(unfit.dose)
    const gone = lunge(times)
    expect(doseOf(gone, undefined)).toBe(gone.dose)
    const noVersion = item('dead-bug', { version: 'gone' as VersionKey, timed: times })
    expect(doseOf(noVersion, ex('dead-bug'))).toBe(noVersion.dose)
    for (const bad of [null, {}, { first: 30 }, { first: '30', second: 45 }]) {
      const i = lunge(bad)
      expect(doseOf(i, ex(i.exerciseId)), JSON.stringify(bad)).toBe(i.dose)
    }
  })
})

describe('withTimed (021)', () => {
  const items = [lunge(), item('glute-bridge')]

  it('changes one item only', () => {
    const next = withTimed(items, 0, { first: 30, second: 30 })
    expect(next[0].timed).toEqual({ first: 30, second: 30 })
    expect(next[0].dose).toBe(items[0].dose)
    expect(next[1]).toBe(items[1])
  })

  it('returns the item to what it was, with no timed field left', () => {
    const back = withTimed(withTimed(items, 0, { first: 30, second: 30 }), 0, null)
    expect(back[0]).toEqual(items[0])
    expect('timed' in back[0]).toBe(false)
  })

  it('ignores an item that isn’t there', () => {
    expect(withTimed(items, 5, null)).toBe(items)
  })
})

describe('the set’s length (021)', () => {
  it('counts the seconds of a timed item, on both sides', () => {
    expect(setMinutes([lunge()])).toBe(2)
    // (150 + 150) s on each side, plus the transition.
    expect(setMinutes([lunge({ first: 150, second: 150 })])).toBe(10)
  })
})

describe('stepTimed (021)', () => {
  const t = { first: 30, second: 45 }

  it('steps one position by 5 seconds', () => {
    expect(stepTimed(t, 'first', 1)).toEqual({ first: 35, second: 45 })
    expect(stepTimed(t, 'second', -1)).toEqual({ first: 30, second: 40 })
    expect(stepTimed({ first: 32, second: 45 }, 'first', 1)).toEqual({ first: 35, second: 45 })
  })

  it('stays between 10 and 300 seconds', () => {
    const low = { first: 10, second: 300 }
    expect(stepTimed(low, 'first', -1)).toBe(low)
    expect(stepTimed(low, 'second', 1)).toBe(low)
  })
})
