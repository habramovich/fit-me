import { describe, expect, it } from 'vitest'
import { emptyDraft, validateDraft } from './custom'
import { allExercises } from './index'
import { hasDetails, nameWords, searchLinks, similarExercises, startFrom } from './similar'

describe('similar exercises (spec 008 US4, R11)', () => {
  it('splits a name into the words that count', () => {
    expect(nameWords('Cat-cow with the Breath')).toEqual(['cat', 'cow', 'breath'])
    expect(nameWords('Up & go')).toEqual([])
  })

  it('suggests nothing for a name without words to match', () => {
    expect(similarExercises('', allExercises)).toEqual([])
    expect(similarExercises('xy', allExercises)).toEqual([])
    expect(similarExercises('zzzzzz', allExercises)).toEqual([])
  })

  it('matches word beginnings both ways and gives at most three', () => {
    const found = similarExercises('calf', allExercises)
    expect(found.length).toBeGreaterThan(0)
    expect(found.length).toBeLessThanOrEqual(3)
    for (const e of found) expect(nameWords(e.name).some((w) => w.startsWith('calf'))).toBe(true)
  })

  it('SC-006: typing any built-in name suggests it in the first three', () => {
    for (const e of allExercises) {
      expect(
        similarExercises(e.name, allExercises).map((x) => x.id),
        e.name,
      ).toContain(e.id)
    }
  })
})

describe('search links (R12)', () => {
  it('needs three letters', () => {
    expect(searchLinks(' ab ')).toBeNull()
    expect(searchLinks('12345')).toBeNull()
  })

  it('searches the web and videos for the name', () => {
    const links = searchLinks('Towel calf stretch')!
    expect(links.web).toBe('https://www.google.com/search?q=Towel%20calf%20stretch%20exercise')
    expect(links.videos).toBe(
      'https://www.youtube.com/results?search_query=Towel%20calf%20stretch%20exercise%20how%20to',
    )
  })
})

describe('start from an exercise (FR-013)', () => {
  it('copies every field but the name, photo and figure request', () => {
    const draft = {
      ...emptyDraft(),
      name: 'My calf stretch',
      image: 'data:image/jpeg;base64,AAAA',
      figureWanted: true,
    }
    const e = allExercises[0]
    const next = startFrom(draft, e)
    expect(next.name).toBe('My calf stretch')
    expect(next.image).toBe(draft.image)
    expect(next.figureWanted).toBe(true)
    expect(next.technique).toBe(e.technique)
    expect(next.worksAreas).toEqual(e.worksAreas)
    expect(next.steps).toBe(e.standard.steps.join('\n'))
  })

  it('gives a draft that saves for most built-ins', () => {
    const ok = allExercises.filter(
      (e) => validateDraft(startFrom({ ...emptyDraft(), name: 'Mine' }, e)).ok,
    )
    expect(ok.length / allExercises.length).toBeGreaterThan(0.8)
  })

  it('knows when more than the name is filled in', () => {
    const empty = emptyDraft()
    expect(hasDetails({ ...empty, name: 'Anything' }, empty)).toBe(false)
    expect(hasDetails({ ...empty, steps: 'Stand tall' }, empty)).toBe(true)
    expect(hasDetails({ ...empty, technique: 'yoga' }, empty)).toBe(true)
  })
})
