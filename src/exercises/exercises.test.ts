// Validates every exercise against specs/002-exercise-library-player/data-model.md.
import { describe, expect, it } from 'vitest'
import { transitionArrows } from '../figure/geometry'
import {
  allExercises,
  estimateSeconds,
  formatDose,
  formatRange,
  getExercise,
  paceOf,
  searchExercises,
} from './index'
import type { Exercise, FigureSpec, Limbs, Point, Pose, Version } from './types'

const isPoint = (p: unknown): p is Point =>
  Array.isArray(p) &&
  p.length === 2 &&
  p.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= -10 && n <= 260)

function checkLimbs(l: Limbs) {
  for (const j of ['el', 'wr', 'kn', 'an', 'to'] as const) expect(isPoint(l[j]), j).toBe(true)
}

function checkPose(p: Pose) {
  for (const j of ['head', 'sh', 'hip'] as const) expect(isPoint(p[j]), j).toBe(true)
  if (p.ctrl) expect(isPoint(p.ctrl)).toBe(true)
  checkLimbs(p.N)
  checkLimbs(p.F)
}

function checkFigure(f: FigureSpec, repeated: boolean) {
  const n = f.keyframes.length
  expect(n).toBeGreaterThanOrEqual(2)
  expect(n).toBeLessThanOrEqual(4)
  f.keyframes.forEach(checkPose)
  expect(f.labels).toHaveLength(n)
  f.labels.forEach((l) => expect(l.length).toBeGreaterThan(0))
  for (let i = 0; i < n; i++) {
    const arrows = transitionArrows(f, i)
    // A ring (hoop) can show the path instead of arrows.
    expect(arrows.length, `arrows for transition ${i}`).toBeGreaterThanOrEqual(f.ring ? 0 : 1)
    expect(arrows.length).toBeLessThanOrEqual(2)
    arrows.forEach((a) => expect(isPoint(a.p) && isPoint(a.q)).toBe(true))
  }
  if (f.breath) expect(f.breath).toHaveLength(n)
  if (repeated && f.view === 'side') {
    expect(f.breath, 'repeated side-view movements say when to breathe in and out').toBeDefined()
  }
  expect(f.alt.length).toBeGreaterThan(20)
}

function checkVersion(v: Version) {
  const d = v.dose
  const [min, max] = d.range
  if (d.kind === 'reps') {
    expect(min).toBeGreaterThanOrEqual(1)
    expect(max).toBeLessThanOrEqual(50)
    expect(d.reps).toBeGreaterThanOrEqual(min)
    expect(d.reps).toBeLessThanOrEqual(max)
    expect(d.sets).toBeGreaterThanOrEqual(1)
    expect(d.sets).toBeLessThanOrEqual(5)
  } else {
    expect(min).toBeGreaterThanOrEqual(5)
    expect(max).toBeLessThanOrEqual(300)
    expect(d.seconds).toBeGreaterThanOrEqual(min)
    expect(d.seconds).toBeLessThanOrEqual(max)
  }
  expect(v.steps.length).toBeGreaterThanOrEqual(2)
  expect(v.steps.length).toBeLessThanOrEqual(6)
  expect(v.cues.length).toBeGreaterThanOrEqual(2)
  expect(v.cues.length).toBeLessThanOrEqual(3)
  expect(v.breathing.length).toBeGreaterThan(10)
  expect(v.figure, 'every built-in has a figure').toBeDefined()
  checkFigure(v.figure!, d.kind === 'reps')
}

describe('exercise library', () => {
  it('has unique kebab-case ids', () => {
    const ids = allExercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/))
  })

  it('replaces only added exercises, each at most once, with who suggested it (008 R13)', () => {
    const replaced = allExercises.flatMap((e) => e.replaces ?? [])
    expect(new Set(replaced).size).toBe(replaced.length)
    for (const id of replaced) expect(id).toMatch(/^custom-[A-Za-z0-9]+$/)
    for (const e of allExercises.filter((x) => x.replaces?.length)) {
      expect(e.suggestedBy, e.id).toBeTruthy()
      expect(e.addedBy, e.id).toBeUndefined()
    }
  })

  it('contains the owner’s eight favourites (FR-007)', () => {
    const ids = allExercises.map((e) => e.id)
    for (const id of [
      'pelvic-tilts',
      'cat-cow',
      'hip-circles',
      'shoulder-rotations',
      'dead-bug',
      'glute-bridge',
      'figure-four',
      'bird-dog',
    ]) {
      expect(ids).toContain(id)
    }
  })

  describe.each(allExercises.map((e) => [e.id, e] as const))('%s', (_id, e) => {
    it('has complete metadata', () => {
      expect(e.name.length).toBeGreaterThan(0)
      expect(e.name.length).toBeLessThanOrEqual(40)
      expect(e.worksAreas.length).toBeGreaterThan(0)
      expect(e.equipment.length).toBeGreaterThan(0)
      expect(e.phases.length).toBeGreaterThan(0)
      expect(e.batch).toBeGreaterThanOrEqual(1)
      expect(['standing', 'seated', 'kneeling', 'lying']).toContain(e.position)
      expect(['gentle', 'moderate', 'vigorous']).toContain(e.intensity)
      expect(Array.isArray(e.tags)).toBe(true)
    })

    it('has valid versions', () => {
      checkVersion(e.standard)
      if (e.easier) checkVersion(e.easier)
      if (e.harder) checkVersion(e.harder)
    })

    it('has a pace that fits its dose (006 FR-007)', () => {
      for (const v of [e.standard, e.easier, e.harder].filter(Boolean) as Version[]) {
        const pace = paceOf(e, v)
        if (pace === 'hold') expect(v.dose.kind, 'a hold is timed').toBe('time')
        if (v.dose.kind === 'reps') {
          expect(v.secondsPerRep, 'repetitions need a time per rep').toBeGreaterThan(0)
        }
        if (pace === 'brisk') expect(e.technique, 'brisk is for cardio').toBe('cardio')
        const holdAt = v.figure?.holdAt
        if (holdAt !== undefined) {
          expect(pace).toBe('hold')
          expect(holdAt).toBeGreaterThanOrEqual(1)
          expect(holdAt).toBeLessThan(v.figure!.keyframes.length)
        }
      }
    })

    it('has a low-impact version if cardio (FR-002b)', () => {
      if (e.technique !== 'cardio') return
      const versions = [e.standard, e.easier, e.harder].filter(Boolean) as Version[]
      expect(versions.some((v) => v.lowImpact)).toBe(true)
    })
  })
})

describe('pace (006 US2)', () => {
  const pace = (id: string) => {
    const e = getExercise(id) as Exercise
    return paceOf(e, e.standard)
  }
  it('gives each kind of move its pace', () => {
    expect(pace('childs-pose')).toBe('hold')
    expect(pace('wall-sit')).toBe('hold')
    expect(pace('glute-bridge')).toBe('slow')
    expect(pace('wave-hands-like-clouds')).toBe('flowing')
    expect(pace('tai-chi-commencement')).toBe('flowing')
    expect(pace('cat-cow')).toBe('flowing')
    expect(pace('march-in-place')).toBe('brisk')
  })
  it('lets a version or exercise override the default', () => {
    const e = getExercise('glute-bridge') as Exercise
    expect(paceOf(e, { ...e.standard, pace: 'flowing' })).toBe('flowing')
    expect(paceOf({ ...e, pace: 'flowing' }, e.standard)).toBe('flowing')
  })
})

describe('helpers', () => {
  it('searches by name, technique and body area', () => {
    expect(searchExercises('bird').map((e) => e.id)).toEqual(['bird-dog'])
    expect(searchExercises('hips').length).toBeGreaterThan(1)
    expect(searchExercises('YOGA').every((e) => e.technique === 'yoga')).toBe(true)
    expect(searchExercises('')).toHaveLength(allExercises.length)
    expect(searchExercises('zzz')).toHaveLength(0)
  })

  it('formats doses and ranges', () => {
    expect(formatDose({ kind: 'reps', reps: 8, range: [6, 10], sets: 2, perSide: true })).toBe(
      '2 × 8 per side',
    )
    expect(formatDose({ kind: 'reps', reps: 10, range: [8, 15], sets: 1, perSide: false })).toBe(
      '10',
    )
    expect(formatDose({ kind: 'time', seconds: 30, range: [20, 45], perSide: true })).toBe(
      '30 s per side',
    )
    expect(formatRange({ kind: 'time', seconds: 30, range: [20, 45], perSide: true })).toBe(
      '20–45 s recommended',
    )
  })

  it('estimates time including both sides and rests', () => {
    const v = allExercises.find((e) => e.id === 'dead-bug')!.standard
    // 8 reps × 2 sets × 2 sides × 4 s + 20 s rest + 10 s transition
    expect(estimateSeconds(v)).toBe(8 * 2 * 2 * 4 + 20 + 10)
  })
})

describe('batch 8 (012)', () => {
  it('brings the library to 87 exercises, twelve of them new', () => {
    expect(allExercises).toHaveLength(87)
    expect(
      allExercises
        .filter((e) => e.batch === 8)
        .map((e) => e.id)
        .sort(),
    ).toEqual([
      'chair-dip',
      'goblet-squat',
      'kettlebell-curl',
      'kettlebell-deadlift',
      'kettlebell-halo',
      'kettlebell-press',
      'kettlebell-row',
      'kettlebell-swing',
      'plank',
      'push-up',
      'side-plank',
      'wrist-warm-up',
    ])
  })

  it('keeps levels as designed: only push-up and swing are above beginner', () => {
    const level = (id: string) => getExercise(id)!.level
    expect(level('push-up')).toBe('intermediate')
    expect(level('kettlebell-swing')).toBe('intermediate')
    for (const e of allExercises.filter((x) => x.batch < 8)) expect(e.level).toBe('beginner')
  })
})

describe('kettlebell exercises (012)', () => {
  const versions = (e: Exercise) => [e.standard, e.easier, e.harder].filter(Boolean) as Version[]
  const needsBell = (e: Exercise, v: Version) => (v.equipment ?? e.equipment).includes('kettlebell')

  it('needs a kettlebell in every version of a kettlebell exercise', () => {
    const bell = allExercises.filter((e) => versions(e).some((v) => needsBell(e, v)))
    expect(bell.map((e) => e.id).sort()).toEqual([
      'goblet-squat',
      'kettlebell-curl',
      'kettlebell-deadlift',
      'kettlebell-halo',
      'kettlebell-press',
      'kettlebell-row',
      'kettlebell-swing',
    ])
    for (const e of bell) for (const v of versions(e)) expect(needsBell(e, v), e.id).toBe(true)
  })

  it('draws the bell in every version of a kettlebell exercise', () => {
    for (const e of allExercises.filter((x) => versions(x).some((v) => needsBell(x, v)))) {
      for (const v of versions(e)) expect(v.figure?.props?.bell, e.id).toBeDefined()
    }
  })
})

describe('Stretching and Mobility (011 US4)', () => {
  const ids = (t: Exercise['technique']) =>
    allExercises
      .filter((e) => e.technique === t)
      .map((e) => e.id)
      .sort()

  it('holds the held stretches in Stretching', () => {
    expect(ids('stretching')).toEqual([
      'calf-stretch',
      'cross-body-shoulder-stretch',
      'hamstring-stretch',
      'neck-side-stretch',
      'seated-spinal-twist',
      'side-lunge-stretch',
      'standing-side-stretch',
      'standing-thigh-stretch',
      'upper-back-hug',
    ])
  })

  it('keeps the moving exercises in Mobility', () => {
    expect(ids('mobility')).toEqual([
      'ankle-circles',
      'chest-opener',
      'chin-tucks',
      'hip-circles',
      'kettlebell-halo',
      'pelvic-tilts',
      'seated-side-bend',
      'shoulder-rolls',
      'shoulder-rotations',
      'standing-torso-twist',
      'wall-angels',
      'windshield-wipers',
      'wrist-warm-up',
    ])
  })
})
