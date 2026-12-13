import { describe, expect, it } from 'vitest'
import { getExercise } from '../exercises'
import { focusFit } from '../exercises/focus'
import type { Equipment } from '../exercises/types'
import { DEFAULT_PROFILE } from '../profile/types'
import { PHASE_ORDER, MAX_SET_ITEMS, inRange } from './edit'
import { setMinutes } from './minutes'
import { STARTER_SETS, avoidedAreas, getStarter, missingKettlebell } from './starters'

const BASIC: Equipment[] = ['none', 'mat', 'chair', 'wall']

describe('starter sets (013 US2)', () => {
  it('are the eight, in order', () => {
    expect(STARTER_SETS.map((s) => s.id)).toEqual([
      'legs',
      'core',
      'back',
      'shoulders',
      'arms',
      'balance',
      'mobility',
      'kettlebell',
    ])
    expect(new Set(STARTER_SETS.map((s) => s.name)).size).toBe(8)
  })

  describe.each(STARTER_SETS.map((s) => [s.id, s] as const))('%s', (_id, s) => {
    it('uses real exercises, versions, parts and amounts', () => {
      for (const i of s.items) {
        const e = getExercise(i.exerciseId)
        expect(e, i.exerciseId).toBeDefined()
        expect(e![i.version], `${i.exerciseId} ${i.version}`).toBeDefined()
        expect(e!.phases, `${i.exerciseId} in ${i.phase}`).toContain(i.phase)
        expect(inRange(i.dose), `${i.exerciseId} amount`).toBe(true)
        expect(i.dose.kind).toBe(e![i.version]!.dose.kind)
      }
      expect(s.items.length).toBeLessThanOrEqual(MAX_SET_ITEMS)
      expect(new Set(s.items.map((i) => i.exerciseId)).size).toBe(s.items.length)
    })

    it('has a warm-up, a main part and a cool-down, in that order, of 12–18 minutes', () => {
      for (const phase of PHASE_ORDER)
        expect(
          s.items.some((i) => i.phase === phase),
          phase,
        ).toBe(true)
      const order = s.items.map((i) => PHASE_ORDER.indexOf(i.phase))
      expect(order).toEqual([...order].sort((a, b) => a - b))
      const minutes = setMinutes(s.items)
      expect(minutes).toBeGreaterThanOrEqual(12)
      expect(minutes).toBeLessThanOrEqual(18)
    })

    it('needs only a mat, chair or wall, plus what it declares', () => {
      const allowed = new Set<Equipment>([...BASIC, ...s.needs])
      for (const i of s.items) {
        const e = getExercise(i.exerciseId)!
        const have = e[i.version]!.equipment ?? e.equipment
        for (const q of have) expect(allowed.has(q), `${i.exerciseId} needs ${q}`).toBe(true)
      }
      if (s.id === 'kettlebell') {
        expect(s.needs).toEqual(['kettlebell'])
      } else {
        expect(s.needs).toEqual([])
      }
    })

    it('has a main part that fits its focus', () => {
      for (const i of s.items.filter((x) => x.phase === 'main')) {
        const e = getExercise(i.exerciseId)!
        if (s.focus)
          expect(focusFit(e, s.focus), `${i.exerciseId} for ${s.focus}`).toBeGreaterThan(0)
        else {
          const have = e[i.version]!.equipment ?? e.equipment
          expect(have, `${i.exerciseId} needs a kettlebell`).toContain('kettlebell')
        }
      }
    })
  })

  it('mostly fits each focus fully in the main part', () => {
    for (const s of STARTER_SETS.filter((x) => x.focus)) {
      const main = s.items.filter((i) => i.phase === 'main')
      const full = main.filter((i) => focusFit(getExercise(i.exerciseId)!, s.focus!) === 2)
      expect(full.length / main.length, s.id).toBeGreaterThanOrEqual(0.8)
    }
  })

  it('finds a set by id', () => {
    expect(getStarter('core')?.name).toBe('Core starter')
    expect(getStarter('nope')).toBeUndefined()
  })

  it('says when a kettlebell is missing', () => {
    const kb = getStarter('kettlebell')!
    expect(missingKettlebell(kb, DEFAULT_PROFILE)).toBe(true)
    expect(missingKettlebell(kb, { equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'] })).toBe(
      false,
    )
    expect(missingKettlebell(getStarter('core')!, DEFAULT_PROFILE)).toBe(false)
  })

  it('lists the avoided areas a set loads', () => {
    const arms = getStarter('arms')!
    expect(avoidedAreas(arms, DEFAULT_PROFILE)).toEqual([])
    expect(avoidedAreas(arms, { avoidAreas: ['wrists', 'neck'] })).toEqual(['wrists'])
    expect(avoidedAreas(getStarter('balance')!, { avoidAreas: ['wrists'] })).toEqual([])
    expect(avoidedAreas(getStarter('mobility')!, { avoidAreas: ['wrists'] })).toEqual(['wrists']) // cat-cow
  })
})
