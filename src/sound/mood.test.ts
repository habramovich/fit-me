import { describe, expect, it } from 'vitest'
import { allExercises } from '../exercises'
import { exerciseMood, moodFor } from './mood'

const items = (...ids: string[]) => ids.map((exerciseId) => ({ exerciseId }))

describe('moodFor', () => {
  it('uses the routine for a plan', () => {
    expect(moodFor('plan:calm', [])).toBe('calm')
    expect(moodFor('plan:weekend', [])).toBe('calm')
    expect(moodFor('plan:desk', [])).toBe('steady')
    expect(moodFor('plan:strength', items('cat-cow'))).toBe('steady')
    expect(moodFor('plan:cardio', [])).toBe('upbeat')
  })

  it('takes the most common mood of a set', () => {
    expect(moodFor('set:a', items('march-in-place', 'heel-flicks', 'cat-cow'))).toBe('upbeat')
    expect(moodFor('set:a', items('bird-dog', 'calf-raises', 'march-in-place'))).toBe('steady')
    expect(moodFor('single:cat-cow', items('cat-cow'))).toBe('calm')
  })

  it('breaks a tie toward the calmer mood', () => {
    expect(moodFor('set:a', items('cat-cow', 'bird-dog'))).toBe('calm')
    expect(moodFor('set:a', items('bird-dog', 'march-in-place'))).toBe('steady')
  })

  it('is calm with no known exercises', () => {
    expect(moodFor('sample', [])).toBe('calm')
    expect(moodFor('set:a', items('no-such-exercise'))).toBe('calm')
    expect(moodFor('plan:unknown', [])).toBe('calm')
  })
})

describe('exerciseMood', () => {
  it.each([
    ['march-in-place', 'upbeat'],
    ['glute-bridge', 'steady'],
    ['cat-cow', 'calm'],
  ] as const)('gives %s %s', (id, mood) => {
    expect(exerciseMood(id)).toBe(mood)
  })

  it('maps every technique', () => {
    const mood = {
      yoga: 'calm',
      taichi: 'calm',
      mobility: 'calm',
      stretching: 'calm',
      strength: 'steady',
      cardio: 'upbeat',
    } as const
    for (const technique of Object.keys(mood) as (keyof typeof mood)[]) {
      const of = allExercises.filter((e) => e.technique === technique)
      expect(of.length).toBeGreaterThan(0)
      for (const e of of) expect(exerciseMood(e.id), e.id).toBe(mood[technique])
    }
  })

  it('is calm for a missing or unknown exercise', () => {
    expect(exerciseMood(undefined)).toBe('calm')
    expect(exerciseMood('no-such-exercise')).toBe('calm')
  })
})
