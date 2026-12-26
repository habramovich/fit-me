import { describe, expect, it } from 'vitest'
import { getExercise } from './index'
import { offeredParts, pickedParts } from './parts'
import type { Phase } from './types'

const march = getExercise('march-in-place')!
const stretch = getExercise('calf-stretch')!

describe('parts (022)', () => {
  it('offers no cool-down for cardio', () => {
    expect(offeredParts(march)).toEqual(['warmup', 'main'])
    expect(offeredParts(stretch)).toEqual(['warmup', 'main', 'cooldown'])
  })

  it('ignores a pick that is not offered', () => {
    const pick = (parts: Phase[]) => pickedParts(march, { 'march-in-place': parts })
    expect(pick(['cooldown'])).toBeUndefined()
    expect(pick(['warmup', 'cooldown'])).toEqual(['warmup'])
    expect(pickedParts(march, {})).toBeUndefined()
    expect(pickedParts(march, { 'march-in-place': [] })).toBeUndefined()
    expect(pickedParts(stretch, { 'calf-stretch': ['cooldown'] })).toEqual(['cooldown'])
  })
})
