// Validates every exercise against specs/002-exercise-library-player/data-model.md.
import { describe, expect, it } from 'vitest'
import { blockRect, transitionArrows } from '../figure/geometry'
import {
  allExercises,
  cautionOf,
  estimateSeconds,
  formatDose,
  formatRange,
  gearLine,
  getExercise,
  paceOf,
  searchExercises,
} from './index'
import { focusFit } from './focus'
import { stationOf } from './position'
import type { Exercise, FigureSpec, Limbs, Point, Pose, TimeDose, Version } from './types'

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
  // With long stays in each pose (018), one breath per pose would be wrong.
  if (repeated && f.view === 'side' && (f.holdShare ?? 0) < 0.6) {
    expect(f.breath, 'repeated side-view movements say when to breathe in and out').toBeDefined()
  }
  expect(f.alt.length).toBeGreaterThan(20)
}

/** Safety wording belongs in the Take care note, not in steps or cues (016 FR-003). */
const SAFETY_WORDS = /\b(pain|painful|pinch|pinches|stop if)\b/i

/** A Take care note: 1–2 sentences, 20–180 characters (016). */
function checkCaution(text: string, where: string) {
  expect(text.length, where).toBeGreaterThanOrEqual(20)
  expect(text.length, where).toBeLessThanOrEqual(180)
  const sentences = text.match(/[.!?](\s|$)/g) ?? []
  expect(sentences.length, `${where}: one or two sentences`).toBeGreaterThanOrEqual(1)
  expect(sentences.length, `${where}: one or two sentences`).toBeLessThanOrEqual(2)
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
  checkFigure(v.figure, d.kind === 'reps')
}

describe('exercise library', () => {
  it('has unique kebab-case ids', () => {
    const ids = allExercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/))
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

    it('can be placed as standing, chair or mat (019)', () => {
      for (const v of [e.standard, e.easier, e.harder].filter(Boolean) as Version[]) {
        const position = v.position ?? e.position
        const equipment = v.equipment ?? e.equipment
        const chair = equipment.includes('chair')
        const mat = equipment.includes('mat')
        if (position === 'seated') expect(Number(chair) + Number(mat), e.id).toBe(1)
        else if (position === 'standing') expect(mat, e.id).toBe(false)
        else expect(mat, e.id).toBe(true)
      }
    })

    it('has a pace that fits its dose (006 FR-007)', () => {
      for (const v of [e.standard, e.easier, e.harder].filter(Boolean) as Version[]) {
        const pace = paceOf(e, v)
        if (pace === 'hold') expect(v.dose.kind, 'a hold is timed').toBe('time')
        if (v.dose.kind === 'reps') {
          expect(v.secondsPerRep, 'repetitions need a time per rep').toBeGreaterThan(0)
        }
        if (pace === 'brisk') expect(e.technique, 'brisk is for cardio').toBe('cardio')
        if (v.figure.holdAt !== undefined) {
          expect(pace).toBe('hold')
          expect(v.figure.holdAt).toBeGreaterThanOrEqual(1)
          expect(v.figure.holdAt).toBeLessThan(v.figure.keyframes.length)
        }
      }
    })

    it('says when to take care, and keeps safety words out of steps and cues (016)', () => {
      checkCaution(e.caution, e.id)
      for (const v of [e.standard, e.easier, e.harder].filter(Boolean) as Version[]) {
        if (v.caution !== undefined) checkCaution(v.caution, `${e.id} version`)
        for (const line of [...v.steps, ...v.cues]) expect(line, e.id).not.toMatch(SAFETY_WORDS)
      }
    })

    it('keeps cardio standing, without a wall or chair (022)', () => {
      if (e.technique !== 'cardio') return
      for (const v of [e.standard, e.easier, e.harder].filter(Boolean) as Version[]) {
        expect(stationOf(e, v), e.id).toBe('standing')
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
    // "yoga" also finds what uses the yoga strap or yoga blocks (016).
    const usesYogaGear = (e: Exercise) =>
      [e.standard, e.easier, e.harder].some((v) =>
        (v?.equipment ?? e.equipment).some((q) => q === 'strap' || q === 'block'),
      )
    expect(searchExercises('YOGA').every((e) => e.technique === 'yoga' || usesYogaGear(e))).toBe(
      true,
    )
    expect(searchExercises('')).toHaveLength(allExercises.length)
    expect(searchExercises('zzz')).toHaveLength(0)
  })

  it('searches by equipment, in any version (016)', () => {
    const found = searchExercises('kettlebell').map((e) => e.id)
    expect(found).toContain('goblet-squat')
    const needsBell = allExercises.filter((e) =>
      [e.standard, e.easier, e.harder].some(
        (v) => v && (v.equipment ?? e.equipment).includes('kettlebell'),
      ),
    )
    expect(found.sort()).toEqual(needsBell.map((e) => e.id).sort())
  })

  it('gives a version its own Take care note when it has one, else the exercise’s (016)', () => {
    const e = getExercise('glute-bridge') as Exercise
    expect(cautionOf(e, e.standard)).toBe(e.caution)
    expect(cautionOf(e, { ...e.standard, caution: 'Only this version.' })).toBe(
      'Only this version.',
    )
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

  it('formats a timed two-position dose with its own times (021)', () => {
    const d: TimeDose = { kind: 'time', seconds: 75, switchAt: 30, range: [4, 8], perSide: true }
    expect(formatDose(d)).toBe('30\u00a0+\u00a045\u00a0s per side')
    expect(formatRange(d)).toBe('30 s, then 45 s per side')
    expect(formatDose({ ...d, perSide: false })).toBe('30\u00a0+\u00a045\u00a0s')
    expect(formatRange({ ...d, perSide: false })).toBe('30 s, then 45 s')
    const v = getExercise('low-lunge-hamstring')!.standard
    const plain: TimeDose = { kind: 'time', seconds: 75, range: [4, 8], perSide: true }
    expect(estimateSeconds({ ...v, dose: d })).toBe(estimateSeconds({ ...v, dose: plain }))
  })

  it('estimates time including both sides and rests', () => {
    const v = allExercises.find((e) => e.id === 'dead-bug')!.standard
    // 8 reps × 2 sets × 2 sides × 4 s + 20 s rest + 10 s transition
    expect(estimateSeconds(v)).toBe(8 * 2 * 2 * 4 + 20 + 10)
  })
})

describe('batch 8 (012)', () => {
  it('brought the library to 87 exercises, twelve of them new', () => {
    expect(allExercises.filter((e) => e.batch <= 8)).toHaveLength(87)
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

describe('batch 9 (016)', () => {
  it('brings the library to 97 exercises, ten of them new', () => {
    expect(allExercises.filter((e) => e.batch <= 9)).toHaveLength(97)
    expect(allExercises.slice(87, 97).every((e) => e.batch === 9)).toBe(true)
    expect(allExercises.filter((e) => e.batch === 9)).toHaveLength(10)
  })

  it('makes only the single-leg deadlift, windmill and half get-up intermediate', () => {
    const above = allExercises.filter((e) => e.batch === 9 && e.level !== 'beginner')
    expect(above.map((e) => e.id).sort()).toEqual([
      'half-get-up',
      'kettlebell-windmill',
      'single-leg-deadlift',
    ])
    expect(above.every((e) => e.level === 'intermediate')).toBe(true)
  })
})

describe('batch 10 (017)', () => {
  it('brings the library to 109 exercises, twelve of them new and all yoga', () => {
    expect(allExercises.filter((e) => e.batch <= 10)).toHaveLength(109)
    const added = allExercises.slice(97, 109)
    expect(added.every((e) => e.batch === 10 && e.technique === 'yoga')).toBe(true)
    expect(allExercises.filter((e) => e.batch === 10)).toHaveLength(12)
  })

  it('makes only warrior three, half moon, dancer, camel and boat intermediate', () => {
    const above = allExercises.filter((e) => e.batch === 10 && e.level !== 'beginner')
    expect(above.map((e) => e.id).sort()).toEqual([
      'boat-pose',
      'camel-pose',
      'dancer-pose',
      'half-moon',
      'warrior-three',
    ])
    expect(above.every((e) => e.level === 'intermediate')).toBe(true)
  })
})

describe('batch 11 (017)', () => {
  const RESTFUL = [
    'supported-fish',
    'supported-bridge',
    'reclined-bound-angle',
    'legs-up-the-wall',
    'happy-baby',
    'body-scan',
  ]

  it('brings the library to 119 exercises, ten of them new, all gentle yoga', () => {
    expect(allExercises.filter((e) => e.batch <= 11)).toHaveLength(119)
    const added = allExercises.slice(109, 119)
    expect(
      added.every((e) => e.batch === 11 && e.technique === 'yoga' && e.intensity === 'gentle'),
    ).toBe(true)
    expect(allExercises.filter((e) => e.batch === 11)).toHaveLength(10)
  })

  it('makes only pigeon intermediate', () => {
    const above = allExercises.filter((e) => e.batch === 11 && e.level !== 'beginner')
    expect(above.map((e) => [e.id, e.level])).toEqual([['pigeon-pose', 'intermediate']])
  })

  it('keeps the restful poses in the cool-down with long holds', () => {
    for (const id of RESTFUL) {
      const e = getExercise(id)!
      expect(e.phases, id).toEqual(['cooldown'])
      const most = id === 'legs-up-the-wall' || id === 'body-scan' ? 300 : 180
      for (const v of [e.standard, e.easier, e.harder]) {
        if (!v) continue
        const dose = v.dose as TimeDose
        expect(dose.seconds, id).toBeGreaterThanOrEqual(45)
        expect(dose.seconds, id).toBeLessThanOrEqual(120)
        expect(dose.range[1], id).toBeLessThanOrEqual(most)
      }
    }
  })
})

describe('yoga blocks and strap (017)', () => {
  const versions = (e: Exercise) => [e.standard, e.easier, e.harder].filter(Boolean) as Version[]

  it('draws blocks in exactly the versions that need them', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        const needs = (v.equipment ?? e.equipment).includes('block')
        const drawn = (v.figure.props?.blocks?.length ?? 0) > 0
        expect(drawn, e.id).toBe(needs)
      }
    }
  })

  it('draws a strap in exactly the versions that need one', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        const strap = v.figure.props?.strap
        expect(Boolean(strap), e.id).toBe((v.equipment ?? e.equipment).includes('strap'))
        if (strap && !strap.foot) expect(strap.hands, e.id).toBe('both')
      }
    }
  })

  it('finds by gear exactly the exercises with a version that needs it', () => {
    for (const [word, gear] of [
      ['strap', 'strap'],
      ['blocks', 'block'],
    ] as const) {
      const need = allExercises.filter((e) =>
        versions(e).some((v) => (v.equipment ?? e.equipment).includes(gear)),
      )
      expect(need.length, word).toBeGreaterThan(0)
      expect(searchExercises(word).map((e) => e.id)).toEqual(need.map((e) => e.id))
    }
  })

  it('keeps every block inside the figure box and on or above the mat', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        for (const block of v.figure.props?.blocks ?? []) {
          const r = blockRect(block)
          expect(r.x, e.id).toBeGreaterThanOrEqual(8)
          expect(r.x + r.width, e.id).toBeLessThanOrEqual(242)
          expect(r.y + r.height, e.id).toBeLessThanOrEqual(152)
        }
      }
    }
  })
})

describe('gear lines (017)', () => {
  const VERSIONS = ['easier', 'standard', 'harder'] as const
  const withLines = allExercises.flatMap((e) =>
    VERSIONS.flatMap((k) => (e[k]?.withGear ? [{ e, k, v: e[k], line: e[k].withGear }] : [])),
  )

  it('is on exactly the agreed poses and versions', () => {
    expect(withLines.map(({ e, k, line }) => `${e.id} ${k} ${line.gear}`).sort()).toEqual([
      'butterfly easier block',
      'butterfly standard block',
      'childs-pose standard block',
      'crescent-lunge easier block',
      'crescent-lunge standard block',
      'forward-fold standard block',
      'hamstring-stretch easier strap',
      'hamstring-stretch standard strap',
      'low-lunge standard block',
      'triangle-pose easier block',
      'triangle-pose standard block',
    ])
  })

  it('is short, has no safety wording and needs gear the version doesn’t', () => {
    for (const { e, v, line } of withLines) {
      expect(line.text.length, e.id).toBeGreaterThanOrEqual(20)
      expect(line.text.length, e.id).toBeLessThanOrEqual(180)
      expect(line.text.match(/[.!?](\s|$)/g)?.length ?? 0, e.id).toBeGreaterThanOrEqual(1)
      expect(line.text.match(/[.!?](\s|$)/g)?.length ?? 0, e.id).toBeLessThanOrEqual(2)
      expect(line.text, e.id).not.toMatch(/\b(pain|painful|pinch|pinches|stop if)\b/i)
      // The label "With …:" is added when shown.
      expect(line.text, e.id).not.toMatch(/^With\b/)
      expect(v.equipment ?? e.equipment, e.id).not.toContain(line.gear)
    }
  })

  it('gives the line only to a person who has the gear', () => {
    const fold = getExercise('forward-fold')!.standard
    expect(gearLine(fold, ['mat', 'block'])).toEqual({
      label: 'With blocks',
      text: fold.withGear!.text,
    })
    expect(gearLine(fold, ['mat', 'strap'])).toBeNull()
    expect(gearLine(getExercise('hamstring-stretch')!.standard, ['strap'])?.label).toBe(
      'With a strap',
    )
    expect(gearLine(getExercise('cobra')!.standard, ['strap', 'block'])).toBeNull()
  })
})

describe('kettlebell exercises (012)', () => {
  const versions = (e: Exercise) => [e.standard, e.easier, e.harder].filter(Boolean) as Version[]
  const needsBell = (e: Exercise, v: Version) => (v.equipment ?? e.equipment).includes('kettlebell')

  it('needs a kettlebell in every version of a kettlebell exercise', () => {
    const bell = allExercises.filter((e) => versions(e).some((v) => needsBell(e, v)))
    expect(bell.map((e) => e.id).sort()).toEqual([
      'around-the-world',
      'floor-press',
      'goblet-reverse-lunge',
      'goblet-squat',
      'half-get-up',
      'half-kneeling-press',
      'kettlebell-curl',
      'kettlebell-deadlift',
      'kettlebell-halo',
      'kettlebell-press',
      'kettlebell-pullover',
      'kettlebell-row',
      'kettlebell-swing',
      'kettlebell-windmill',
      'kickstand-deadlift',
      'single-leg-deadlift',
      'suitcase-carry',
    ])
    for (const e of bell) for (const v of versions(e)) expect(needsBell(e, v), e.id).toBe(true)
  })

  it('passes the bell with one hand per key pose (016)', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        const at = v.figure.props?.bell?.at
        if (at) expect(at, e.id).toHaveLength(v.figure.keyframes.length)
      }
    }
  })

  it('draws the bell in every version of a kettlebell exercise', () => {
    for (const e of allExercises.filter((x) => versions(x).some((v) => needsBell(x, v)))) {
      for (const v of versions(e)) expect(v.figure.props?.bell, e.id).toBeDefined()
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
      'forearm-stretch',
      'hamstring-stretch',
      'neck-side-stretch',
      'seated-spinal-twist',
      'side-lunge-stretch',
      'standing-side-stretch',
      'standing-thigh-stretch',
      'thread-the-needle',
      'upper-back-hug',
    ])
  })

  it('keeps the moving exercises in Mobility', () => {
    expect(ids('mobility')).toEqual([
      'ankle-circles',
      'around-the-world',
      'chair-upper-back-stretch',
      'chest-opener',
      'chin-tucks',
      'hip-circles',
      'kettlebell-halo',
      'kneeling-hip-reach',
      'leg-swings',
      'open-book',
      'pelvic-tilts',
      'seated-side-bend',
      'shoulder-pass-through',
      'shoulder-rolls',
      'shoulder-rotations',
      'standing-torso-twist',
      'wall-angels',
      'windshield-wipers',
      'wrist-warm-up',
    ])
  })
})

describe('batch 12 (018)', () => {
  const added = allExercises.slice(119)

  it('brings the library to 129 exercises, ten of them new, all beginner', () => {
    expect(allExercises).toHaveLength(129)
    expect(added.every((e) => e.batch === 12 && e.level === 'beginner')).toBe(true)
    expect(allExercises.filter((e) => e.batch === 12)).toHaveLength(10)
    const count = (t: Exercise['technique']) => added.filter((e) => e.technique === t).length
    expect([count('mobility'), count('strength'), count('stretching')]).toEqual([5, 3, 2])
  })

  it('offers seven of the ten for the Back focus', () => {
    const notBack = added.filter((e) => focusFit(e, 'back') === 0).map((e) => e.id)
    expect(notBack).toEqual(['neck-presses', 'forearm-stretch', 'leg-swings'])
  })
})

describe('figure additions (018)', () => {
  const versions = (e: Exercise) => [e.standard, e.easier, e.harder].filter(Boolean) as Version[]

  it('sets a hold share only where it has an effect', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        const share = v.figure.holdShare
        if (share === undefined) continue
        expect(share, e.id).toBeGreaterThanOrEqual(0)
        expect(share, e.id).toBeLessThanOrEqual(0.8)
        expect(paceOf(e, v), e.id).toBe('slow')
      }
    }
  })

  it('puts fingertips in every key pose of a figure or none, per side', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        for (const side of ['N', 'F'] as const) {
          const tips = v.figure.keyframes.map((k) => k[side].fi).filter(Boolean)
          expect([0, v.figure.keyframes.length], e.id).toContain(tips.length)
          for (const tip of tips) expect(isPoint(tip), e.id).toBe(true)
        }
      }
    }
  })

  it('gives a passed strap one anchor per key pose, and no foot', () => {
    for (const e of allExercises) {
      for (const v of versions(e)) {
        const strap = v.figure.props?.strap
        if (!strap?.at) continue
        expect(strap.at, e.id).toHaveLength(v.figure.keyframes.length)
        expect(strap.foot, e.id).toBeUndefined()
      }
    }
  })

  it('draws the chair and the wall in exactly the new versions that need them', () => {
    for (const e of allExercises.filter((x) => x.batch >= 12)) {
      for (const v of versions(e)) {
        const equipment = v.equipment ?? e.equipment
        const props = v.figure.props
        expect(Boolean(props?.chair || props?.seat), e.id).toBe(equipment.includes('chair'))
        expect(props?.wall !== undefined, e.id).toBe(equipment.includes('wall'))
      }
    }
  })

  it('never moves the head in neck presses', () => {
    for (const v of versions(getExercise('neck-presses')!)) {
      const heads = v.figure.keyframes.map((k) => k.head.join())
      expect(new Set(heads).size).toBe(1)
    }
  })
})
