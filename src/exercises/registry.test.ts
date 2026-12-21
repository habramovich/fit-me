import { afterEach, describe, expect, it } from 'vitest'
import {
  allExercises,
  createRegistry,
  getExercise,
  libraryExercises,
  setAddedExercises,
} from './index'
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

describe('a built-in that replaces an added exercise (spec 008 US5, R13)', () => {
  const drawn: Exercise = {
    ...allExercises[1],
    id: 'towel-calf-stretch',
    name: 'Towel calf stretch',
    replaces: ['custom-old'],
    suggestedBy: 'Alice',
  }
  const reg = createRegistry([...allExercises, drawn])

  afterEach(() => reg.setAddedExercises([]))

  it('takes the place of the added exercise in the library', () => {
    reg.setAddedExercises([added('custom-old'), added('custom-other', 'Other')])
    const ids = reg.libraryExercises().map((e) => e.id)
    expect(ids).not.toContain('custom-old')
    expect(ids).toContain('custom-other')
    expect(ids.filter((id) => id === 'towel-calf-stretch')).toHaveLength(1)
  })

  it('resolves the old id, even after the added exercise is deleted', () => {
    reg.setAddedExercises([added('custom-old')])
    expect(reg.getExercise('custom-old')?.id).toBe('towel-calf-stretch')
    reg.setAddedExercises([])
    expect(reg.getExercise('custom-old')?.id).toBe('towel-calf-stretch')
  })

  it('SC-007: maps old ids to the built-in, the current key winning', () => {
    expect(reg.canonicalId('custom-old')).toBe('towel-calf-stretch')
    expect(reg.canonicalId('custom-other')).toBe('custom-other')
    expect(reg.byCanonicalId({ 'custom-old': 'favourite', x: 'notForMe' })).toEqual({
      'towel-calf-stretch': 'favourite',
      x: 'notForMe',
    })
    expect(
      reg.byCanonicalId({ 'custom-old': 'favourite', 'towel-calf-stretch': 'notForMe' }),
    ).toEqual({ 'towel-calf-stretch': 'notForMe' })
  })
})
