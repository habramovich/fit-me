import { describe, expect, it } from 'vitest'
import { allExercises, getExercise } from './index'
import { fromDoc } from './custom'
import { FOCUS_ORDER, byFocus, focusFit, fitsFocus, isFocus, type Focus } from './focus'

const fit = (id: string, focus: Focus) => focusFit(getExercise(id)!, focus)

describe('focusFit (013)', () => {
  it('fully fits when the primary area belongs to the focus', () => {
    expect(fit('push-up', 'arms')).toBe(2)
    expect(fit('chair-dip', 'arms')).toBe(2)
    expect(fit('plank', 'core')).toBe(2)
    expect(fit('glute-bridge', 'legs')).toBe(2)
    expect(fit('clamshells', 'legs')).toBe(2) // hips count as legs & glutes
    expect(fit('superman', 'back')).toBe(2)
    expect(fit('wall-angels', 'shoulders')).toBe(2)
    expect(fit('chin-tucks', 'shoulders')).toBe(2) // neck
    expect(fit('wrist-warm-up', 'arms')).toBe(2) // wrists
  })

  it('partly fits when only a later area belongs', () => {
    expect(fit('plank', 'shoulders')).toBe(1)
    expect(fit('prone-w-raises', 'back')).toBe(2) // upper back first
    expect(fit('prone-w-raises', 'shoulders')).toBe(1)
    expect(fit('bird-dog', 'back')).toBe(1) // core, glutes, lower back, shoulders
    expect(fit('childs-pose', 'legs')).toBe(1) // lower back first, hips later
  })

  it('does not fit unrelated exercises', () => {
    expect(fit('push-up', 'legs')).toBe(0)
    expect(fit('glute-bridge', 'arms')).toBe(0)
    expect(fit('neck-side-stretch', 'core')).toBe(0)
  })

  it('Balance is the balance tag, with no partial fit', () => {
    expect(fit('tree-pose', 'balance')).toBe(2)
    expect(fit('single-leg-balance', 'balance')).toBe(2)
    expect(fit('glute-bridge', 'balance')).toBe(0)
  })

  it('Mobility & stretching: mobility and stretching fully, gentle yoga partly', () => {
    expect(fit('hip-circles', 'mobility')).toBe(2)
    expect(fit('hamstring-stretch', 'mobility')).toBe(2)
    expect(fit('cat-cow', 'mobility')).toBe(1) // gentle yoga
    expect(fit('downward-dog', 'mobility')).toBe(0) // moderate yoga
    expect(fit('glute-bridge', 'mobility')).toBe(0)
  })

  it('Full body suits everything fully', () => {
    for (const e of allExercises) expect(focusFit(e, 'full')).toBe(2)
  })

  it('has the eight focuses and recognises them', () => {
    expect(FOCUS_ORDER).toHaveLength(8)
    expect(FOCUS_ORDER.every(isFocus)).toBe(true)
    expect(isFocus('hips')).toBe(false)
    expect(isFocus(undefined)).toBe(false)
  })

  it('gives every focus enough exercises (SC-006)', () => {
    for (const f of FOCUS_ORDER.filter((x) => x !== 'full')) {
      const list = byFocus(allExercises, f)
      expect(list.length, f).toBeGreaterThanOrEqual(6)
      expect(list.filter((e) => focusFit(e, f) === 2).length, f).toBeGreaterThanOrEqual(5)
    }
  })
})

describe('byFocus', () => {
  it('puts fully fitting exercises first and keeps the library order inside each group', () => {
    const list = byFocus(allExercises, 'back')
    const fits = list.map((e) => focusFit(e, 'back'))
    expect(fits).toEqual([...fits].sort((a, b) => b - a))
    expect(list.every((e) => fitsFocus(e, 'back'))).toBe(true)
    for (const group of [2, 1]) {
      const inGroup = list.filter((e) => focusFit(e, 'back') === group).map((e) => e.id)
      const inLibrary = allExercises.filter((e) => focusFit(e, 'back') === group).map((e) => e.id)
      expect(inGroup).toEqual(inLibrary)
    }
  })

  it('returns everything for Full body, in library order', () => {
    expect(byFocus(allExercises, 'full').map((e) => e.id)).toEqual(allExercises.map((e) => e.id))
  })
})

describe('exercises added in the app (spec 008)', () => {
  it('get their focuses from their areas, technique and tags, primary area first', () => {
    const e = fromDoc('custom-x', {
      name: 'Towel hip opener',
      technique: 'mobility',
      worksAreas: ['hips', 'lowerBack'],
      tags: ['balance'],
      dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    })!
    expect(focusFit(e, 'legs')).toBe(2)
    expect(focusFit(e, 'back')).toBe(1)
    expect(focusFit(e, 'core')).toBe(0)
    expect(focusFit(e, 'mobility')).toBe(2)
    expect(focusFit(e, 'balance')).toBe(2)
  })
})
