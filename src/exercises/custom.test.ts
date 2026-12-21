import { describe, expect, it } from 'vitest'
import {
  DEFAULT_BREATHING,
  FALLBACK_NAME,
  IMAGE_MAX_CHARS,
  IMAGE_PREFIX,
  changedFields,
  emptyDraft,
  fieldsOf,
  firstName,
  fromDoc,
  toDraft,
  validateDraft,
  type ExerciseDraft,
} from './custom'

const valid = (over: Partial<ExerciseDraft> = {}): ExerciseDraft => ({
  ...emptyDraft(),
  name: 'Towel calf stretch',
  technique: 'mobility',
  worksAreas: ['calves'],
  position: 'standing',
  phases: ['warmup', 'cooldown'],
  doseKind: 'time',
  target: '30',
  min: '20',
  max: '45',
  perSide: true,
  steps: 'Loop a towel round the ball of your foot.\n\nPull gently until you feel the calf.',
  ...over,
})

const errorsOf = (d: ExerciseDraft) => {
  const r = validateDraft(d)
  return r.ok ? {} : r.errors
}

describe('validateDraft', () => {
  it('accepts a complete draft and builds the stored fields', () => {
    const r = validateDraft(valid({ cues: 'Keep the knee straight' }))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.fields).toMatchObject({
      name: 'Towel calf stretch',
      dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
      steps: ['Loop a towel round the ball of your foot.', 'Pull gently until you feel the calf.'],
      cues: ['Keep the knee straight'],
      breathing: '',
      equipment: ['none'],
    })
    expect('image' in r.fields).toBe(false)
  })

  it('reports every missing required field', () => {
    const e = errorsOf(emptyDraft())
    for (const k of ['name', 'technique', 'worksAreas', 'position', 'phases', 'steps']) {
      expect(e, k).toHaveProperty(k)
    }
  })

  it('limits the name to 1–60 characters', () => {
    expect(errorsOf(valid({ name: '   ' }))).toHaveProperty('name')
    expect(errorsOf(valid({ name: 'x'.repeat(61) }))).toHaveProperty('name')
    expect(errorsOf(valid({ name: 'x'.repeat(60) }))).not.toHaveProperty('name')
  })

  it('keeps the target inside the recommended range', () => {
    expect(errorsOf(valid({ target: '50' }))).toHaveProperty('dose')
    expect(errorsOf(valid({ min: '4', target: '10' }))).toHaveProperty('dose')
    expect(errorsOf(valid({ max: '601', target: '30' }))).toHaveProperty('dose')
    expect(errorsOf(valid({ target: '30.5' }))).toHaveProperty('dose')
    const reps = { doseKind: 'reps' as const, target: '10', min: '8', max: '12' }
    expect(errorsOf(valid(reps))).not.toHaveProperty('dose')
    expect(errorsOf(valid({ ...reps, max: '101' }))).toHaveProperty('dose')
    expect(errorsOf(valid({ ...reps, sets: '6' }))).toHaveProperty('sets')
  })

  it('limits steps, cues, breathing and seconds per repetition', () => {
    expect(errorsOf(valid({ steps: Array(11).fill('Step').join('\n') }))).toHaveProperty('steps')
    expect(errorsOf(valid({ steps: 'x'.repeat(201) }))).toHaveProperty('steps')
    expect(errorsOf(valid({ cues: Array(6).fill('Cue').join('\n') }))).toHaveProperty('cues')
    expect(errorsOf(valid({ cues: 'x'.repeat(61) }))).toHaveProperty('cues')
    expect(errorsOf(valid({ breathing: 'x'.repeat(201) }))).toHaveProperty('breathing')
    expect(errorsOf(valid({ secondsPerRep: '0' }))).toHaveProperty('secondsPerRep')
    expect(errorsOf(valid({ secondsPerRep: '31' }))).toHaveProperty('secondsPerRep')
  })

  it('accepts only a small JPEG photo', () => {
    const ok = IMAGE_PREFIX + 'a'.repeat(100)
    expect(errorsOf(valid({ image: ok }))).not.toHaveProperty('image')
    expect(errorsOf(valid({ image: 'data:image/png;base64,aaaa' }))).toHaveProperty('image')
    expect(errorsOf(valid({ image: IMAGE_PREFIX + 'a'.repeat(IMAGE_MAX_CHARS) }))).toHaveProperty(
      'image',
    )
  })
})

describe('fromDoc', () => {
  const stored = () => {
    const r = validateDraft(valid({ image: IMAGE_PREFIX + 'abc' }))
    if (!r.ok) throw new Error('invalid')
    return { ...r.fields, schemaVersion: 1, createdBy: 'alice', createdByName: 'Alice' }
  }

  it('turns a stored document into a single-version exercise', () => {
    const e = fromDoc('custom-1', stored())!
    expect(e).toMatchObject({
      id: 'custom-1',
      batch: 0,
      addedBy: { uid: 'alice', name: 'Alice' },
      phases: ['warmup', 'cooldown'],
    })
    expect(e.standard.breathing).toBe(DEFAULT_BREATHING)
    expect(e.standard.image).toBe(IMAGE_PREFIX + 'abc')
    expect(e.standard.figure).toBeUndefined()
    expect(e.easier).toBeUndefined()
  })

  it('round-trips through the edit form', () => {
    const e = fromDoc('custom-1', stored())!
    const again = validateDraft(toDraft(e))
    expect(again.ok).toBe(true)
    if (again.ok) expect(changedFields(fieldsOf(e), again.fields)).toEqual({})
  })

  it('fills safe defaults and drops unreadable documents', () => {
    const e = fromDoc('custom-2', {
      name: 'Plank',
      technique: 'strength',
      dose: { kind: 'time', seconds: 20, range: [10, 30] },
      phases: ['nonsense'],
      worksAreas: ['core', 'elbows'],
      image: 'http://example.com/x.jpg',
    })!
    expect(e.phases).toEqual(['main'])
    expect(e.worksAreas).toEqual(['core'])
    expect(e.equipment).toEqual(['none'])
    expect(e.addedBy?.name).toBe(FALLBACK_NAME)
    expect(e.standard.image).toBeUndefined()
    expect(fromDoc('x', { name: 'Plank', technique: 'strength' })).toBeNull()
    expect(fromDoc('x', { name: '', technique: 'strength', dose: e.standard.dose })).toBeNull()
    expect(fromDoc('x', { name: 'Plank', technique: 'pilates', dose: e.standard.dose })).toBeNull()
  })
})

describe('changedFields', () => {
  it('lists only what changed, and a removed photo as null', () => {
    const before = validateDraft(valid({ image: IMAGE_PREFIX + 'abc' }))
    const after = validateDraft(valid({ name: 'Calf stretch', image: null }))
    if (!before.ok || !after.ok) throw new Error('invalid')
    expect(changedFields(before.fields, after.fields)).toEqual({
      name: 'Calf stretch',
      image: null,
    })
  })
})

describe('firstName', () => {
  it('uses the first word of the display name', () => {
    expect(firstName('Anna Smith')).toBe('Anna')
    expect(firstName('  ')).toBe(FALLBACK_NAME)
    expect(firstName(null)).toBe(FALLBACK_NAME)
    expect(firstName('x'.repeat(50))).toHaveLength(40)
  })
})
