import { describe, expect, it, vi } from 'vitest'

vi.mock('../../firebase', () => ({ db: {} }))

import { planId } from './plans'

describe('planId (013)', () => {
  it('keeps the id plans had before focus sets for Full body', () => {
    expect(planId('calm', 15)).toBe('calm-15')
    expect(planId('calm', 15, 'full')).toBe('calm-15')
  })

  it('gives each focus its own id', () => {
    expect(planId('strength', 20, 'core')).toBe('strength-20-core')
    expect(planId('strength', 20, 'back')).toBe('strength-20-back')
    expect(planId('strength', 20, 'core')).not.toBe(planId('strength', 20))
  })
})
