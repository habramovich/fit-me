import { afterEach, describe, expect, it } from 'vitest'
import { allExercises, getExercise, libraryExercises, setAddedExercises } from './index'
import type { Exercise } from './types'

const added = (id: string, name = 'Towel calf stretch'): Exercise => ({
  ...allExercises[0],
  id,
  name,
  batch: 0,
  addedBy: { uid: 'alice', name: 'Alice' },
})

afterEach(() => setAddedExercises([]))

describe('library registry (spec 008 R2)', () => {
  it('has only built-ins by default', () => {
    expect(libraryExercises()).toEqual(allExercises)
    expect(getExercise('custom-x')).toBeUndefined()
  })

  it('finds added exercises after the built-ins', () => {
    setAddedExercises([added('custom-x')])
    expect(getExercise('custom-x')?.name).toBe('Towel calf stretch')
    expect(libraryExercises()).toHaveLength(allExercises.length + 1)
    expect(libraryExercises().at(-1)?.id).toBe('custom-x')
  })

  it('never lets an added exercise replace a built-in', () => {
    const builtIn = allExercises[0]
    setAddedExercises([added(builtIn.id, 'Impostor')])
    expect(getExercise(builtIn.id)?.name).toBe(builtIn.name)
    expect(libraryExercises()).toEqual(allExercises)
  })

  it('forgets exercises that are no longer in the list', () => {
    setAddedExercises([added('custom-x')])
    setAddedExercises([])
    expect(getExercise('custom-x')).toBeUndefined()
  })
})
