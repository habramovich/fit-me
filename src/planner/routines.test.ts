import { describe, expect, it } from 'vitest'
import { offeredPositions, ROUTINE_ORDER, ROUTINES } from './routines'

describe('offeredPositions (019 US2)', () => {
  const offered = (equipment: Parameters<typeof offeredPositions>[1]) =>
    Object.fromEntries(ROUTINE_ORDER.map((r) => [r, offeredPositions(r, equipment)]))
  const all = ['any', 'standing', 'chair', 'mat']

  it('offers what each session type can be planned in', () => {
    expect(offered(['mat', 'chair', 'wall'])).toEqual({
      calm: all,
      desk: ['any', 'standing', 'chair'],
      strength: all,
      weekend: all,
      cardio: ['any', 'standing'],
    })
  })

  it('leaves out Chair only without a chair, and Mat only without a mat', () => {
    expect(offered(['mat']).calm).toEqual(['any', 'standing', 'mat'])
    expect(offered(['chair']).calm).toEqual(['any', 'standing', 'chair'])
    expect(offered([]).desk).toEqual(['any', 'standing'])
  })
})

describe('Weekend longer (024)', () => {
  it('prefers no technique and says it has a bit of everything', () => {
    expect(ROUTINES.weekend.techniqueBoost).toEqual({})
    expect(ROUTINES.weekend.hint).toBe('Longer, with a bit of everything')
  })
})
