import { describe, expect, it } from 'vitest'
import { FOCUS_ORDER } from './focus'
import { getExercise } from './index'
import { isPositionChoice, placeOf, POSITION_ORDER, STATIONS, stationOf } from './position'
import type { Position, VersionKey, Equipment } from './types'

const place = (id: string, key: VersionKey = 'standard') => {
  const e = getExercise(id)!
  return placeOf(e, e[key]!)
}

describe('placeOf (019)', () => {
  it('puts each version where it is done', () => {
    expect(place('goblet-squat')).toBe('standing')
    expect(place('chair-dip')).toBe('chair')
    expect(place('cat-cow', 'easier')).toBe('chair')
    expect(place('cat-cow')).toBe('mat')
    expect(place('glute-bridge')).toBe('mat')
    // Sitting on the floor is mat, not chair.
    expect(place('butterfly')).toBe('mat')
    expect(place('boat-pose')).toBe('mat')
  })

  it('accepts only the four choices', () => {
    for (const p of POSITION_ORDER) expect(isPositionChoice(p)).toBe(true)
    for (const x of ['kneeling', '', null, 3]) expect(isPositionChoice(x)).toBe(false)
  })

  it('shares no name with a focus, so plan ids cannot collide', () => {
    for (const p of POSITION_ORDER) expect(FOCUS_ORDER as readonly string[]).not.toContain(p)
  })
})

const station = (id: string, key: VersionKey = 'standard') => {
  const e = getExercise(id)!
  return stationOf(e, e[key]!)
}

describe('stationOf (022)', () => {
  it('puts each real version at its place', () => {
    expect(station('goblet-squat')).toBe('standing')
    expect(station('wall-sit')).toBe('wall')
    expect(station('sit-to-stand')).toBe('chair')
    expect(station('chair-dip')).toBe('chair')
    expect(station('butterfly')).toBe('mat')
    expect(station('glute-bridge')).toBe('mat')
  })

  it('takes the floor before the wall, and the wall before the chair', () => {
    const e = getExercise('wall-sit')!
    const at = (position: Position, equipment: Equipment[]) =>
      stationOf(e, { ...e.standard, position, equipment })
    expect(at('lying', ['mat', 'wall'])).toBe('mat')
    expect(at('standing', ['chair', 'wall'])).toBe('wall')
    expect(at('standing', ['chair'])).toBe('chair')
    expect(at('seated', ['none'])).toBe('chair')
    expect(at('standing', ['kettlebell'])).toBe('standing')
  })

  it('has four places', () => {
    expect(STATIONS).toEqual(['standing', 'wall', 'chair', 'mat'])
  })
})
