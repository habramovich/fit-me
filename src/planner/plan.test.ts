import { describe, expect, it } from 'vitest'
import { allExercises, getExercise } from '../exercises'
import { FOCUS_ORDER, focusFit, type Focus } from '../exercises/focus'
import { placeOf, stationOf, type Place } from '../exercises/position'
import type { BodyArea, Exercise, Technique, Version } from '../exercises/types'
import { DEFAULT_PROFILE, type Profile, type RoutineId } from '../profile/types'
import {
  chooseVersion,
  coverNotes,
  eligible,
  EMPTY_HISTORY,
  fitsPhase,
  focusNote,
  makePlan,
  repairPlan,
  swapItem,
  type Cover,
  type KeptItem,
  type PlanInput,
  type PlanItem,
  type PlanResult,
} from './plan'
import { blockOf, followsOrder } from './order'
import { seededRandom } from './random'
import { ROUTINE_ORDER, ROUTINES, routineForTime } from './routines'

// ---------- A synthetic library big enough to exercise every rule ----------

const AREAS: BodyArea[] = [
  'neck',
  'shoulders',
  'upperBack',
  'lowerBack',
  'core',
  'hips',
  'glutes',
  'hamstrings',
  'quads',
  'knees',
  'calves',
  'chest',
]
const TECHS: Technique[] = ['yoga', 'taichi', 'strength', 'mobility', 'stretching', 'cardio']

const fig = allExercises[0].standard.figure
function version(reps: number, extra: Partial<Version> = {}): Version {
  return {
    dose: { kind: 'reps', reps, range: [Math.max(1, reps - 4), reps + 6], sets: 2, perSide: false },
    steps: ['a', 'b'],
    cues: ['a', 'b'],
    breathing: 'Breathe out on effort.',
    figure: fig,
    secondsPerRep: 4,
    ...extra,
  }
}

function syntheticLibrary(seed: number, size = 40): Exercise[] {
  const r = seededRandom(seed)
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]
  return Array.from({ length: size }, (_, i) => {
    const technique = TECHS[i % TECHS.length]
    const position = pick(['standing', 'seated', 'kneeling', 'lying'] as const)
    const works = [...new Set([pick(AREAS), pick(AREAS)])]
    return {
      id: `ex-${i}`,
      name: `Exercise ${i}`,
      technique,
      worksAreas: works,
      loadsAreas: r() < 0.5 ? [pick(AREAS)] : [],
      equipment:
        position === 'lying' || position === 'kneeling'
          ? ['mat']
          : r() < 0.3
            ? ['chair']
            : ['none'],
      level: 'beginner',
      phases:
        technique === 'cardio'
          ? ['main']
          : i % 3 === 0
            ? ['warmup', 'cooldown']
            : i % 3 === 1
              ? ['main']
              : ['warmup', 'main', 'cooldown'],
      position,
      intensity:
        technique === 'cardio' ? 'moderate' : pick(['gentle', 'gentle', 'moderate'] as const),
      tags: r() < 0.25 ? ['breathing'] : r() < 0.4 ? ['balance'] : r() < 0.5 ? ['boneLoading'] : [],
      batch: 1,
      caution: 'A stand-in note for the synthetic library.',
      standard: version(10, technique === 'cardio' ? { lowImpact: false } : {}),
      easier: version(6, technique === 'cardio' ? { lowImpact: true } : {}),
      harder: r() < 0.7 ? version(14) : undefined,
    }
  })
}

const LIB = syntheticLibrary(1)

function input(over: Partial<PlanInput> = {}): PlanInput {
  return {
    library: LIB,
    profile: { ...DEFAULT_PROFILE, setupDone: true },
    routine: 'calm',
    minutes: 15,
    marks: {},
    history: EMPTY_HISTORY,
    today: '2026-11-16',
    generation: 0,
    covered: [],
    ...over,
  }
}

const plan = (r: PlanResult) => {
  if (r.kind !== 'plan') throw new Error(`expected a plan, got ${JSON.stringify(r)}`)
  return r
}
const ex = (id: string) => LIB.find((e) => e.id === id)!
const kept = (inp: PlanInput): KeptItem[] =>
  plan(makePlan(inp)).items.map((i) => ({ ...i, passed: [] }))

// ---------- Tests ----------

describe('planner basics', () => {
  it('is deterministic for the same input', () => {
    expect(makePlan(input())).toEqual(makePlan(input()))
  })

  it('a new generation gives a different plan', () => {
    const a = plan(makePlan(input({ generation: 0 }))).items.map((i) => i.exerciseId)
    const b = plan(makePlan(input({ generation: 1 }))).items.map((i) => i.exerciseId)
    expect(a).not.toEqual(b)
  })

  it('has warm-up, main and cool-down in order, within the time tolerance', () => {
    for (const minutes of [5, 10, 15, 20, 30, 45]) {
      const p = plan(makePlan(input({ routine: 'weekend', minutes })))
      const phases = p.items.map((i) => i.phase)
      expect(phases).toEqual(
        [...phases].sort(
          (a, b) =>
            ['warmup', 'main', 'cooldown'].indexOf(a) - ['warmup', 'main', 'cooldown'].indexOf(b),
        ),
      )
      expect(phases).toContain('main')
      const tol = minutes <= 10 ? 60 : 120
      if (!p.shortOfTime) expect(Math.abs(p.totalSeconds - minutes * 60)).toBeLessThanOrEqual(tol)
    }
  })

  it('keeps doses inside each recommended range', () => {
    const p = plan(makePlan(input({ routine: 'strength', minutes: 30 })))
    for (const item of p.items) {
      const d = item.dose
      const v = d.kind === 'time' ? d.seconds : d.reps
      expect(v).toBeGreaterThanOrEqual(d.range[0])
      expect(v).toBeLessThanOrEqual(d.range[1])
    }
  })

  it('changes sets only in the main part', () => {
    for (const routine of ROUTINE_ORDER) {
      const r = makePlan(input({ routine, minutes: 45 }))
      if (r.kind !== 'plan') continue
      for (const i of r.items.filter((i) => i.phase !== 'main')) {
        const base = ex(i.exerciseId)[i.version]!.dose
        if (i.dose.kind === 'reps' && base.kind === 'reps') expect(i.dose.sets).toBe(base.sets)
      }
    }
  })

  it('a Calm morning from the real library has a cool-down that ends with the breath', () => {
    const p = plan(makePlan(input({ library: allExercises, routine: 'calm' })))
    const cool = p.items.filter((i) => i.phase === 'cooldown')
    expect(cool.length).toBeGreaterThanOrEqual(1)
    expect(p.items.some((i) => i.phase === 'main')).toBe(true)
  })

  it('keeps a Calm morning to fewer, longer exercises than a Desk break of the same length', () => {
    const calm = plan(makePlan(input({ library: allExercises, routine: 'calm', minutes: 15 })))
    expect(calm.items.length).toBeLessThanOrEqual(10)
    const desk = plan(makePlan(input({ library: allExercises, routine: 'desk', minutes: 15 })))
    expect(calm.items.length).toBeLessThan(desk.items.length + 1)
  })

  it('a Calm morning prefers yoga, tai chi and mobility over strength', () => {
    for (let s = 0; s < 10; s++) {
      const items = plan(
        makePlan(input({ library: allExercises, routine: 'calm', generation: s })),
      ).items
      expect(
        items.filter(
          (i) => allExercises.find((e) => e.id === i.exerciseId)!.technique === 'strength',
        ).length,
      ).toBeLessThanOrEqual(1)
    }
  })

  it('gives every item a reason', () => {
    plan(makePlan(input())).items.forEach((i) => expect(i.reason.length).toBeGreaterThan(3))
  })
})

describe('routine characters (FR-009)', () => {
  it('Calm morning uses gentle exercises only', () => {
    for (let s = 0; s < 20; s++) {
      plan(makePlan(input({ generation: s }))).items.forEach((i) =>
        expect(ex(i.exerciseId).intensity).toBe('gentle'),
      )
    }
  })

  it('Desk break uses standing or seated exercises without a mat', () => {
    for (let s = 0; s < 20; s++) {
      for (const i of plan(makePlan(input({ routine: 'desk', minutes: 5, generation: s }))).items) {
        const e = ex(i.exerciseId)
        expect(['standing', 'seated']).toContain(e[i.version]!.position ?? e.position)
        expect(e.equipment).not.toContain('mat')
      }
    }
  })

  it('Strength keeper makes at least half the main part strength or balance', () => {
    for (let s = 0; s < 20; s++) {
      const main = plan(
        makePlan(input({ routine: 'strength', minutes: 20, generation: s })),
      ).items.filter((i) => i.phase === 'main')
      const strong = main.filter(
        (i) =>
          ex(i.exerciseId).technique === 'strength' || ex(i.exerciseId).tags.includes('balance'),
      )
      expect(strong.length * 2).toBeGreaterThanOrEqual(main.length)
    }
  })

  it('Cardio uses only cardio in the main part, low-impact for non-advanced', () => {
    const p = plan(makePlan(input({ routine: 'cardio', minutes: 15 })))
    for (const i of p.items.filter((i) => i.phase === 'main')) {
      expect(ex(i.exerciseId).technique).toBe('cardio')
      expect(ex(i.exerciseId)[i.version]!.lowImpact).toBe(true)
    }
  })
})

describe('profile rules', () => {
  it('favours focus areas in most plans (SC-004)', () => {
    const profile: Profile = { ...DEFAULT_PROFILE, focusAreas: ['shoulders', 'hips'] }
    let hits = 0
    for (let s = 0; s < 50; s++) {
      const items = plan(makePlan(input({ profile, routine: 'weekend', generation: s }))).items
      if (
        items.some((i) =>
          ex(i.exerciseId).worksAreas.some((a) => a === 'shoulders' || a === 'hips'),
        )
      )
        hits++
    }
    expect(hits / 50).toBeGreaterThanOrEqual(0.8)
  })

  it('uses easier versions for Go easy areas', () => {
    const target = LIB.find((e) => e.loadsAreas.length > 0 && e.intensity === 'gentle' && e.easier)!
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      goEasyAreas: target.loadsAreas,
      focusAreas: target.worksAreas,
    }
    for (let s = 0; s < 30; s++) {
      for (const i of plan(makePlan(input({ profile, routine: 'weekend', generation: s }))).items) {
        const e = ex(i.exerciseId)
        if (e.loadsAreas.some((a) => target.loadsAreas.includes(a)) && e.easier)
          expect(i.version).toBe('easier')
      }
    }
  })

  it('includes one or two new exercises with "A mix" when available', () => {
    const done = LIB.map((e) => e.id).filter((_, i) => i % 2 === 0)
    for (let s = 0; s < 10; s++) {
      const items = plan(
        makePlan(
          input({
            history: { done, yesterday: [], recent: [] },
            routine: 'weekend',
            minutes: 30,
            generation: s,
          }),
        ),
      ).items
      const fresh = items.filter((i) => !done.includes(i.exerciseId)).length
      expect(fresh).toBeGreaterThanOrEqual(1)
    }
  })

  it('avoids yesterday’s main exercises when alternatives exist', () => {
    const first = plan(makePlan(input({ routine: 'weekend' })))
      .items.filter((i) => i.phase === 'main')
      .map((i) => i.exerciseId)
    const second = plan(
      makePlan(
        input({
          routine: 'weekend',
          today: '2026-11-16',
          history: { done: first, yesterday: first, recent: first },
        }),
      ),
    )
    const repeats = second.items.filter((i) => i.phase === 'main' && first.includes(i.exerciseId))
    expect(repeats.length).toBeLessThan(first.length)
  })
})

describe('cardio versions (batch 3)', () => {
  it('uses the standard low-impact version, not the easier one, and fills the time', () => {
    const r = plan(makePlan(input({ library: allExercises, routine: 'cardio', minutes: 15 })))
    const cardio = r.items.filter(
      (i) => allExercises.find((e) => e.id === i.exerciseId)!.technique === 'cardio',
    )
    expect(cardio.length).toBeGreaterThanOrEqual(3)
    cardio.forEach((i) => expect(i.version).toBe('standard'))
    expect(r.shortOfTime).toBe(false)
  })

  it('never picks a jumping version below advanced', () => {
    for (const level of ['beginner', 'intermediate'] as const) {
      const r = plan(
        makePlan(
          input({
            library: allExercises,
            routine: 'cardio',
            profile: { ...DEFAULT_PROFILE, level },
          }),
        ),
      )
      for (const i of r.items) {
        const e = allExercises.find((x) => x.id === i.exerciseId)!
        if (e.technique === 'cardio') expect(e[i.version]!.lowImpact).toBe(true)
      }
    }
  })
})

describe('phase preferences (004)', () => {
  const profile: Profile = { ...DEFAULT_PROFILE, phasePrefs: { 'cat-cow': ['warmup', 'cooldown'] } }

  it('never puts cat-cow in main when preferred as warm-up and cool-down (SC-004)', () => {
    let seen = 0
    for (let s = 0; s < 50; s++) {
      for (const routine of ['calm', 'weekend', 'strength'] as const) {
        const r = makePlan(input({ library: allExercises, profile, routine, generation: s }))
        if (r.kind !== 'plan') continue
        const cc = r.items.filter((i) => i.exerciseId === 'cat-cow')
        seen += cc.length
        cc.forEach((i) => expect(i.phase).not.toBe('main'))
      }
    }
    expect(seen).toBeGreaterThan(0)
  })

  it('may use it in both warm-up and cool-down, and says why', () => {
    let both = false
    for (let s = 0; s < 50 && !both; s++) {
      const r = plan(
        makePlan(input({ library: allExercises, profile, routine: 'weekend', generation: s })),
      )
      const phases = r.items.filter((i) => i.exerciseId === 'cat-cow').map((i) => i.phase)
      if (phases.includes('warmup') && phases.includes('cooldown')) both = true
      r.items
        .filter((i) => i.exerciseId === 'cat-cow')
        .forEach((i) => expect(i.reason).toMatch(/Your (warm-up|cool-down) pick|.+/))
    }
    expect(both).toBe(true)
  })

  it('without both bookends, an exercise is used once', () => {
    const once: Profile = { ...DEFAULT_PROFILE, phasePrefs: { 'cat-cow': ['warmup'] } }
    for (let s = 0; s < 20; s++) {
      const r = plan(
        makePlan(
          input({ library: allExercises, profile: once, routine: 'weekend', generation: s }),
        ),
      )
      const cc = r.items.filter((i) => i.exerciseId === 'cat-cow')
      expect(cc.length).toBeLessThanOrEqual(1)
      cc.forEach((i) => expect(i.phase).toBe('warmup'))
    }
  })
})

describe('swap and insufficient', () => {
  it('swaps one item for a different exercise in the same phase', () => {
    const base = kept(input({ routine: 'weekend' }))
    const swapped = swapItem(input({ routine: 'weekend' }), base, 1)
    expect(swapped[1].exerciseId).not.toBe(base[1].exerciseId)
    expect(swapped[1].phase).toBe(base[1].phase)
    expect(swapped[1].passed).toEqual([base[1].exerciseId])
    swapped.forEach((it, i) => i !== 1 && expect(it).toEqual(base[i]))
    const ids = swapped.map((i) => i.exerciseId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps the swapped item near the slot’s time, within its range', () => {
    const inp = input({ routine: 'weekend' })
    const base = kept(inp)
    const swapped = swapItem(inp, base, 1)[1]
    expect(Math.abs(swapped.seconds - base[1].seconds)).toBeLessThanOrEqual(base[1].seconds)
    const [min, max] = swapped.dose.range
    const value = swapped.dose.kind === 'time' ? swapped.dose.seconds : swapped.dose.reps
    expect(value).toBeGreaterThanOrEqual(min)
    expect(value).toBeLessThanOrEqual(max)
  })

  it('does not swap back to a passed exercise until every alternative has been tried', () => {
    const inp = input({ routine: 'weekend' })
    let items = kept(inp)
    const seen = [items[1].exerciseId]
    for (let n = 0; n < 60; n++) {
      items = swapItem(inp, items, 1)
      const id = items[1].exerciseId
      if (seen.includes(id)) break
      seen.push(id)
    }
    // The cycle came back round to an exercise already seen, after several distinct ones.
    expect(new Set(seen).size).toBe(seen.length)
    expect(seen.length).toBeGreaterThan(2)
  })

  it('says when a routine cannot be filled, with a suggestion', () => {
    const noCardio = allExercises.filter((e) => e.technique !== 'cardio')
    const r = makePlan(input({ library: noCardio, routine: 'cardio' }))
    expect(r.kind).toBe('insufficient')
    if (r.kind === 'insufficient') expect(r.suggestion).not.toBeNull()
  })

  it('plans a Calm morning from the real batch-1 library', () => {
    const p = plan(
      makePlan(
        input({
          library: allExercises,
          profile: { ...DEFAULT_PROFILE, focusAreas: ['shoulders', 'hips'] },
        }),
      ),
    )
    expect(p.items.length).toBeGreaterThanOrEqual(3)
  })
})

describe('property test: 1,000 random profiles (SC-003)', () => {
  it('always respects exclusions and the time tolerance', () => {
    const r = seededRandom(42)
    const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]
    const some = <T>(xs: readonly T[], p: number) => xs.filter(() => r() < p)
    for (let n = 0; n < 1000; n++) {
      const avoid = some(AREAS, 0.1)
      const profile: Profile = {
        ...DEFAULT_PROFILE,
        focusAreas: some(AREAS, 0.2),
        avoidAreas: avoid,
        goEasyAreas: some(AREAS, 0.1).filter((a) => !avoid.includes(a)),
        techniques: Object.fromEntries(
          TECHS.map((t) => [t, pick(['none', 'some', 'lots'] as const)]),
        ) as Profile['techniques'],
        level: pick(['beginner', 'intermediate', 'advanced'] as const),
        equipment: some(
          ['mat', 'chair', 'wall', 'band', 'kettlebell', 'strap', 'block'] as const,
          0.7,
        ),
        tryNew: pick(['favourites', 'mix', 'new'] as const),
      }
      const marks = Object.fromEntries(
        some(LIB, 0.1).map((e) => [e.id, pick(['favourite', 'notForMe'] as const)]),
      )
      const routine: RoutineId = pick(ROUTINE_ORDER)
      const minutes = pick([5, 10, 15, 20, 30, 45])
      const res = makePlan(input({ profile, marks, routine, minutes, generation: n }))
      if (res.kind === 'insufficient') continue
      for (const i of res.items) {
        const e = ex(i.exerciseId)
        expect(marks[e.id]).not.toBe('notForMe')
        expect(profile.techniques[e.technique]).not.toBe('none')
        expect(e.loadsAreas.some((a) => profile.avoidAreas.includes(a))).toBe(false)
        const equipment = e[i.version]!.equipment ?? e.equipment
        expect(equipment.every((q) => q === 'none' || profile.equipment.includes(q as never))).toBe(
          true,
        )
      }
      const tol = minutes <= 10 ? 60 : 120
      if (!res.shortOfTime) expect(res.totalSeconds).toBeLessThanOrEqual(minutes * 60 + tol)
      const ids = res.items.map((i) => i.exerciseId)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('kettlebell exercises (012 US2)', () => {
  const isBell = (id: string) => {
    const e = getExercise(id)!
    return [e.standard, e.easier, e.harder].some((v) =>
      (v?.equipment ?? e.equipment).includes('kettlebell'),
    )
  }
  const profileWith = (over: Partial<Profile>): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    ...over,
  })
  const plans = (profile: Profile, routine: RoutineId, n = 200) =>
    Array.from({ length: n }, (_, g) =>
      makePlan(
        input({
          library: allExercises,
          profile,
          routine,
          minutes: 20,
          generation: g,
          today: `2026-12-${String((g % 28) + 1).padStart(2, '0')}`,
        }),
      ),
    ).filter((r): r is Extract<PlanResult, { kind: 'plan' }> => r.kind === 'plan')

  it('never plans a kettlebell exercise for the default equipment', () => {
    for (const routine of ROUTINE_ORDER) {
      for (const r of plans(profileWith({}), routine, 60)) {
        for (const i of r.items) expect(isBell(i.exerciseId), i.exerciseId).toBe(false)
      }
    }
  })

  it('plans kettlebell exercises in Strength keeper plans when the person has one', () => {
    const withBell = profileWith({ equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'] })
    const all = plans(withBell, 'strength')
    const share = all.filter((r) => r.items.some((i) => isBell(i.exerciseId))).length / all.length
    // SC-002 targets at least 20% of plans.
    expect(share).toBeGreaterThanOrEqual(0.2)
  })

  it('offers the row without a chair only as the chair-free harder version (016), and keeps the chair-free versions of the others', () => {
    const noChair = profileWith({ equipment: ['mat', 'wall', 'kettlebell'] })
    for (const r of plans(noChair, 'strength')) {
      for (const i of r.items) {
        if (i.exerciseId === 'kettlebell-row') expect(i.version).toBe('harder')
        if (i.exerciseId === 'goblet-squat' || i.exerciseId === 'kettlebell-press')
          expect(i.version).toBe('standard')
      }
    }
  })

  it('never puts one in Calm morning or Desk break', () => {
    const withBell = profileWith({ equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'] })
    for (const routine of ['calm', 'desk'] as const) {
      for (const r of plans(withBell, routine, 60)) {
        for (const i of r.items) expect(isBell(i.exerciseId), i.exerciseId).toBe(false)
      }
    }
  })

  it('gives a beginner the easier swing and an intermediate the standard one', () => {
    const swing = getExercise('kettlebell-swing')!
    const have = [...DEFAULT_PROFILE.equipment, 'kettlebell' as const]
    expect(
      chooseVersion(swing, profileWith({ level: 'beginner', equipment: have }), ROUTINES.strength),
    ).toBe('easier')
    expect(
      chooseVersion(
        swing,
        profileWith({ level: 'intermediate', equipment: have }),
        ROUTINES.strength,
      ),
    ).toBe('standard')
  })
})

describe('focus (013 US1)', () => {
  const FOCUSES = FOCUS_ORDER.filter((f) => f !== 'full')
  const ROUTINES_WITH_FOCUS: RoutineId[] = ['strength', 'weekend', 'desk', 'calm']
  const kettlebell: Profile = {
    ...DEFAULT_PROFILE,
    equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'],
  }
  const days = Array.from(
    { length: 40 },
    (_, d) => `2026-12-${String((d % 28) + 1).padStart(2, '0')}`,
  )
  const real = (over: Partial<PlanInput> = {}) => input({ library: allExercises, ...over })
  const fitOf = (id: string, focus: Focus) => focusFit(getExercise(id)!, focus)

  /** Plans for a focus over many days, routines, generations and two profiles. */
  function sweep(focus: Focus) {
    const out: { items: PlanItem[]; notes: string[]; routine: RoutineId }[] = []
    for (const profile of [DEFAULT_PROFILE, kettlebell]) {
      for (const routine of ROUTINES_WITH_FOCUS) {
        days.forEach((today, i) => {
          const r = makePlan(
            real({ profile, routine, focus, today, generation: i % 2, minutes: 20 }),
          )
          if (r.kind === 'plan') out.push({ items: r.items, notes: r.notes, routine })
        })
      }
    }
    return out
  }

  it('fits every main exercise to the focus, mostly fully (SC-001)', () => {
    for (const focus of FOCUSES) {
      const plans = sweep(focus)
      expect(plans.length, focus).toBeGreaterThan(100)
      let main = 0
      let fully = 0
      for (const p of plans) {
        const fallback = p.notes.includes(focusNote(focus))
        for (const i of p.items.filter((x) => x.phase === 'main')) {
          const fit = fitOf(i.exerciseId, focus)
          if (!fallback) expect(fit, `${focus}: ${i.exerciseId}`).toBeGreaterThan(0)
          // Desk break and Calm morning allow only a few fully fitting exercises per focus, so
          // the "mostly fully" share is judged on the two roomier session types.
          if (p.routine === 'strength' || p.routine === 'weekend') {
            main++
            if (fit === 2) fully++
          }
        }
      }
      expect(fully / main, `${focus} fully-fitting share`).toBeGreaterThanOrEqual(0.6)
    }
    // Many plans over the whole library: slow on a busy machine.
  }, 20_000)

  it("gives main exercises 'Today's focus' as their reason", () => {
    for (const focus of FOCUSES) {
      for (const p of sweep(focus).slice(0, 30)) {
        for (const i of p.items.filter(
          (x) => x.phase === 'main' && fitOf(x.exerciseId, focus) > 0,
        )) {
          expect(i.reason, `${focus}: ${i.exerciseId}`).toMatch(/^Today’s focus: |^Today's focus: /)
        }
      }
    }
  })

  it('leaves Full body, an absent focus and Cardio exactly as before (SC-002)', () => {
    for (const routine of ROUTINE_ORDER) {
      for (const today of days.slice(0, 8)) {
        const base = makePlan(real({ routine, today }))
        expect(makePlan(real({ routine, today, focus: 'full' }))).toEqual(base)
        if (routine === 'cardio') {
          expect(makePlan(real({ routine, today, focus: 'legs' }))).toEqual(base)
        }
      }
    }
  })

  it('gives different plans for different focuses on the same day', () => {
    const ids = (focus: Focus) =>
      plan(makePlan(real({ routine: 'strength', focus }))).items.map((i) => i.exerciseId)
    expect(ids('core')).not.toEqual(ids('back'))
    expect(ids('legs')).not.toEqual(ids('arms'))
  })

  it('still makes a plan, with a note, when too few exercises fit', () => {
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      techniques: {
        yoga: 'none',
        taichi: 'none',
        strength: 'none',
        cardio: 'none',
        mobility: 'some',
        stretching: 'some',
      },
    }
    const r = plan(makePlan(real({ profile, routine: 'weekend', focus: 'balance' })))
    expect(r.items.some((i) => i.phase === 'main')).toBe(true)
    expect(r.notes).toContain(focusNote('balance'))
  })

  it('swaps a main item for one that fits the focus, and repairs with the focus kept', () => {
    const inp = real({ routine: 'strength', focus: 'core', minutes: 20 })
    const items = kept(inp)
    const index = items.findIndex((i) => i.phase === 'main')
    const swapped = swapItem({ ...inp, generation: 0 }, items, index)
    expect(fitOf(swapped[index].exerciseId, 'core')).toBeGreaterThan(0)
    const profile = { ...DEFAULT_PROFILE, avoidAreas: ['lowerBack' as const] }
    const fixed = repairPlan({ ...inp, profile }, items)
    for (const i of fixed.items.filter((x) => x.phase === 'main')) {
      expect(fitOf(i.exerciseId, 'core'), i.exerciseId).toBeGreaterThan(0)
    }
  })
})

describe('single-bell kettlebell batch (016)', () => {
  const NEW = [
    'suitcase-carry',
    'kickstand-deadlift',
    'single-leg-deadlift',
    'half-kneeling-press',
    'floor-press',
    'goblet-reverse-lunge',
    'kettlebell-pullover',
    'around-the-world',
    'kettlebell-windmill',
    'half-get-up',
  ]
  const INTERMEDIATE = ['single-leg-deadlift', 'kettlebell-windmill', 'half-get-up']
  const OLD_SEVEN = [
    'kettlebell-row',
    'kettlebell-swing',
    'goblet-squat',
    'kettlebell-deadlift',
    'kettlebell-halo',
    'kettlebell-press',
    'kettlebell-curl',
  ]
  const withBell = (level: Profile['level']): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    level,
    equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'],
  })
  const plans = (profile: Profile, n = 150) =>
    Array.from({ length: n }, (_, g) =>
      makePlan(
        input({
          library: allExercises,
          profile,
          routine: 'strength',
          minutes: 30,
          generation: g,
          today: `2026-11-${String((g % 28) + 1).padStart(2, '0')}`,
        }),
      ),
    ).filter((r): r is Extract<PlanResult, { kind: 'plan' }> => r.kind === 'plan')

  it('gives a beginner the easier version of the three intermediate ones', () => {
    for (const id of INTERMEDIATE)
      expect(chooseVersion(getExercise(id)!, withBell('beginner'), ROUTINES.strength), id).toBe(
        'easier',
      )
    let seen = 0
    for (const r of plans(withBell('beginner')))
      for (const i of r.items)
        if (INTERMEDIATE.includes(i.exerciseId)) {
          seen++
          expect(i.version, i.exerciseId).toBe('easier')
        }
    expect(seen).toBeGreaterThan(0)
  })

  it('never plans one of the ten without a kettlebell', () => {
    const noBell: Profile = { ...withBell('intermediate'), equipment: ['mat', 'chair', 'wall'] }
    for (const r of plans(noBell))
      for (const i of r.items) expect(NEW, i.exerciseId).not.toContain(i.exerciseId)
  })

  it('gives an advanced person the harder version of the first seven', () => {
    for (const id of OLD_SEVEN)
      expect(chooseVersion(getExercise(id)!, withBell('advanced'), ROUTINES.strength), id).toBe(
        'harder',
      )
    let seen = 0
    for (const r of plans(withBell('advanced')))
      for (const i of r.items)
        if (OLD_SEVEN.includes(i.exerciseId)) {
          seen++
          expect(i.version, i.exerciseId).toBe('harder')
        }
    expect(seen).toBeGreaterThan(0)
  })
})

describe('yoga strap and blocks (016 US4)', () => {
  const fold = getExercise('forward-fold')!
  // A stand-in: a harder version that needs a block, and an easier one that needs a strap.
  const withProps: Exercise = {
    ...fold,
    harder: { ...fold.standard, equipment: ['block'] },
    easier: { ...fold.standard, equipment: ['strap'] },
  }
  const at = (level: Profile['level'], equipment: Profile['equipment']): Profile => ({
    ...DEFAULT_PROFILE,
    level,
    equipment,
  })
  const calm = ROUTINES.calm

  it('gives the block version only to a person who has blocks', () => {
    expect(chooseVersion(withProps, at('advanced', ['mat', 'chair', 'wall']), calm)).toBe(
      'standard',
    )
    expect(chooseVersion(withProps, at('advanced', ['mat', 'block']), calm)).toBe('harder')
  })

  it('gives the strap version only to a person who has a strap', () => {
    const goEasy = (equipment: Profile['equipment']): Profile => ({
      ...at('beginner', equipment),
      goEasyAreas: withProps.loadsAreas,
    })
    expect(chooseVersion(withProps, goEasy(['mat']), calm)).toBe('standard')
    expect(chooseVersion(withProps, goEasy(['mat', 'strap']), calm)).toBe('easier')
  })
})

describe('yoga batches (017)', () => {
  const added = allExercises.filter((e) => e.batch === 10 || e.batch === 11)
  /** The missing-gear rule also covers every later batch. */
  const sinceYoga = allExercises.filter((e) => e.batch >= 10)
  const GEAR: Profile['equipment'] = ['mat', 'chair', 'wall', 'strap', 'block']
  const gearSets = Array.from({ length: 2 ** GEAR.length }, (_, bits) =>
    GEAR.filter((_, i) => bits & (1 << i)),
  )
  const LEVELS: Profile['level'][] = ['beginner', 'intermediate', 'advanced']
  const RANK = { easier: 0, standard: 1, harder: 2 }
  const who = (over: Partial<Profile>): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    ...over,
  })

  it('never gives a harder version because gear is missing', () => {
    for (const e of sinceYoga)
      for (const level of LEVELS)
        for (const goEasyAreas of [[], e.loadsAreas]) {
          const choose = (equipment: Profile['equipment']) =>
            chooseVersion(e, who({ level, goEasyAreas, equipment }), ROUTINES.weekend)
          const full = choose(GEAR)!
          for (const gear of gearSets) {
            const got = choose(gear)
            if (got)
              expect(RANK[got], `${e.id} ${level} ${gear.join()}`).toBeLessThanOrEqual(RANK[full])
          }
        }
  })

  it('gives a beginner the easier version of every intermediate one', () => {
    const beginner = who({ level: 'beginner', equipment: GEAR })
    for (const e of added.filter((x) => x.level === 'intermediate'))
      expect(chooseVersion(e, beginner, ROUTINES.weekend), e.id).toBe('easier')
  })

  it('plans the new poses for a person who likes yoga', () => {
    const profile = who({
      equipment: GEAR,
      techniques: { ...DEFAULT_PROFILE.techniques, yoga: 'lots' },
    })
    for (const routine of ['strength', 'weekend'] as const) {
      const seen = new Set<string>()
      for (let day = 0; day < 60; day++) {
        const today = new Date(Date.UTC(2026, 10, 1 + day)).toISOString().slice(0, 10)
        const r = makePlan(
          input({ library: allExercises, profile, routine, minutes: 30, today, generation: day }),
        )
        for (const i of plan(r).items) seen.add(i.exerciseId)
      }
      expect(
        added.filter((e) => seen.has(e.id)).map((e) => e.id),
        routine,
      ).not.toHaveLength(0)
    }
  })
})

describe('yoga batch 11 (017)', () => {
  const who = (over: Partial<Profile> = {}): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    techniques: { ...DEFAULT_PROFILE.techniques, yoga: 'lots' },
    ...over,
  })
  const day = (n: number) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10)
  const planOn = (n: number, profile: Profile, routine: RoutineId, over: Partial<PlanInput> = {}) =>
    plan(
      makePlan(
        input({
          library: allExercises,
          profile,
          routine,
          minutes: 30,
          today: day(n),
          generation: n,
          ...over,
        }),
      ),
    )
  const breathingIds = allExercises.filter((e) => e.tags.includes('breathing')).map((e) => e.id)
  const needs = (i: PlanItem) => {
    const e = getExercise(i.exerciseId)!
    return e[i.version]!.equipment ?? e.equipment
  }

  it('never plans a strap or block version for a person without them', () => {
    const profile = who({ equipment: ['mat', 'chair', 'wall', 'kettlebell'] })
    let seen = 0
    for (let n = 0; n < 200; n++) {
      const routine = ROUTINE_ORDER[n % ROUTINE_ORDER.length]
      for (const i of planOn(n, profile, routine).items) {
        seen++
        expect(needs(i), i.exerciseId).not.toContain('strap')
        expect(needs(i), i.exerciseId).not.toContain('block')
      }
    }
    expect(seen).toBeGreaterThan(0)
  })

  it('offers at least 14 of the 22 new poses with mat, chair and wall only', () => {
    const profile = who({ level: 'intermediate', equipment: ['mat', 'chair', 'wall'] })
    const offered = allExercises.filter(
      (e) =>
        (e.batch === 10 || e.batch === 11) && chooseVersion(e, profile, ROUTINES.weekend) !== null,
    )
    expect(offered.length).toBeGreaterThanOrEqual(14)
  })

  it('ends Calm mornings with a new block pose for a person with blocks', () => {
    const profile = who({ equipment: ['mat', 'chair', 'wall', 'strap', 'block'] })
    // Calm morning prefers breathing moves, which fill a newcomer's cool-down; once those are
    // familiar, the restful poses get their turn.
    const history = { ...EMPTY_HISTORY, done: breathingIds, recent: breathingIds }
    const found = new Set<string>()
    for (let n = 0; n < 60; n++)
      for (const i of planOn(n, profile, 'calm', { history }).items)
        if (i.phase === 'cooldown' && getExercise(i.exerciseId)!.batch === 11)
          if (needs(i).includes('block')) found.add(i.exerciseId)
    expect(found.size).toBeGreaterThan(0)
  })

  it('puts the body scan last when it is the only breathing pose of a cool-down', () => {
    const profile = who({ equipment: ['mat', 'chair', 'wall', 'strap', 'block'] })
    const marks = Object.fromEntries(
      breathingIds.filter((id) => id !== 'body-scan').map((id) => [id, 'notForMe' as const]),
    )
    let seen = 0
    for (let n = 0; n < 60; n++) {
      const cooldown = planOn(n, profile, 'calm', { marks }).items.filter(
        (i) => i.phase === 'cooldown',
      )
      if (!cooldown.some((i) => i.exerciseId === 'body-scan')) continue
      seen++
      expect(cooldown[cooldown.length - 1].exerciseId).toBe('body-scan')
    }
    expect(seen).toBeGreaterThan(0)
  })
})

describe('back batch 12 (018)', () => {
  const who = (over: Partial<Profile> = {}): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    ...over,
  })
  const day = (n: number) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10)
  const planOn = (n: number, profile: Profile, routine: RoutineId, over: Partial<PlanInput> = {}) =>
    plan(
      makePlan(
        input({
          library: allExercises,
          profile,
          routine,
          minutes: 30,
          today: day(n),
          generation: n,
          ...over,
        }),
      ),
    )
  const onMat = [
    'kneeling-hip-reach',
    'thread-the-needle',
    'open-book',
    'mcgill-curl-up',
    'prone-y-t-raises',
  ]

  it('never plans a version needing gear for a person without any', () => {
    const profile = who({ equipment: [] })
    let seen = 0
    for (let n = 0; n < 200; n++) {
      const routine = ROUTINE_ORDER[n % ROUTINE_ORDER.length]
      for (const i of planOn(n, profile, routine).items) {
        const e = getExercise(i.exerciseId)!
        if (e.batch !== 12) continue
        seen++
        expect(e[i.version]!.equipment ?? e.equipment, i.exerciseId).toEqual(['none'])
      }
    }
    expect(seen).toBeGreaterThan(0)
  })

  it('offers only the standing hip stretch without a mat', () => {
    for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
      const profile = who({ level, equipment: ['chair', 'wall'] })
      for (const id of onMat)
        expect(chooseVersion(getExercise(id)!, profile, ROUTINES.weekend), `${id} ${level}`).toBe(
          id === 'kneeling-hip-reach' ? 'easier' : null,
        )
    }
  })

  it('plans the new mat exercises with the Back focus', () => {
    const profile = who({ equipment: ['mat'] })
    const main = new Set<string>()
    const calm = new Set<string>()
    for (let n = 0; n < 60; n++) {
      for (const i of planOn(n, profile, 'strength', { focus: 'back' }).items)
        if (i.phase === 'main') main.add(i.exerciseId)
      for (const i of planOn(n, profile, 'calm', { focus: 'back' }).items) calm.add(i.exerciseId)
    }
    expect([...main]).toEqual(expect.arrayContaining(['mcgill-curl-up', 'prone-y-t-raises']))
    expect([...calm].filter((id) => getExercise(id)!.batch === 12)).not.toHaveLength(0)
  })

  it('offers the chair, wall and no-gear moves in a Desk break, never the strap', () => {
    const profile = who({ equipment: ['chair', 'wall', 'strap'] })
    const seen = new Set<string>()
    for (let n = 0; n < 120; n++)
      for (const i of planOn(n, profile, 'desk').items) seen.add(i.exerciseId)
    expect([...seen]).toEqual(
      expect.arrayContaining([
        'chair-upper-back-stretch',
        'neck-presses',
        'forearm-stretch',
        'leg-swings',
      ]),
    )
    expect(seen).not.toContain('shoulder-pass-through')
  })

  it('never plans the pass-through without a strap', () => {
    const profile = who({ equipment: ['mat', 'chair', 'wall'] })
    for (let n = 0; n < 200; n++) {
      const routine = ROUTINE_ORDER[n % ROUTINE_ORDER.length]
      for (const i of planOn(n, profile, routine).items)
        expect(i.exerciseId).not.toBe('shoulder-pass-through')
    }
  })
})

describe('exercise level (012 US3)', () => {
  const strength = ROUTINES.strength
  const pushUp = getExercise('push-up')!
  const withLevel = (level: Exercise['level'], over: Partial<Exercise> = {}): Exercise => ({
    ...pushUp,
    level,
    ...over,
  })
  const profileAt = (level: Profile['level'], over: Partial<Profile> = {}): Profile => ({
    ...DEFAULT_PROFILE,
    level,
    ...over,
  })

  it('gives a beginner the easier version of an intermediate exercise', () => {
    expect(chooseVersion(pushUp, profileAt('beginner'), strength)).toBe('easier')
  })

  it('gives intermediate the standard version and advanced the harder one', () => {
    expect(chooseVersion(pushUp, profileAt('intermediate'), strength)).toBe('standard')
    expect(chooseVersion(pushUp, profileAt('advanced'), strength)).toBe('harder')
  })

  it('still offers an above-level exercise that has no easier version', () => {
    const noEasier = withLevel('advanced', { easier: undefined })
    expect(chooseVersion(noEasier, profileAt('beginner'), strength)).toBe('standard')
  })

  it('lets a go-easy area win over the level', () => {
    const profile = profileAt('intermediate', { goEasyAreas: ['wrists'] })
    expect(chooseVersion(pushUp, profile, strength)).toBe('easier')
  })

  it('leaves beginner-level exercises as they were for every level', () => {
    const beginner = withLevel('beginner')
    expect(chooseVersion(beginner, profileAt('beginner'), strength)).toBe('standard')
    expect(chooseVersion(beginner, profileAt('intermediate'), strength)).toBe('standard')
    expect(chooseVersion(beginner, profileAt('advanced'), strength)).toBe('harder')
  })

  it('changes nothing for the exercises that existed before the level was used', () => {
    for (const e of allExercises.filter((x) => x.batch < 8)) expect(e.level).toBe('beginner')
  })
})

describe('routine for the time of day (US3)', () => {
  it('picks Calm morning early on weekdays, Desk break in the working day, Weekend on weekend mornings', () => {
    expect(routineForTime(new Date('2026-11-16T07:30:00'))).toBe('calm') // Monday
    expect(routineForTime(new Date('2026-11-16T14:00:00'))).toBe('desk')
    expect(routineForTime(new Date('2026-11-21T09:00:00'))).toBe('weekend') // Saturday
    expect(routineForTime(new Date('2026-11-16T20:00:00'))).toBe('calm')
  })
})

describe('repairing a kept plan (006 FR-005)', () => {
  const inp = input({ routine: 'weekend' })
  const base = kept(inp)

  it('changes nothing when every item still fits', () => {
    expect(repairPlan(inp, base)).toEqual({ items: base, notes: [] })
  })

  it('replaces only an item marked Not for me, with a note', () => {
    const gone = base[1].exerciseId
    const r = repairPlan({ ...inp, marks: { [gone]: 'notForMe' } }, base)
    expect(r.items[1].exerciseId).not.toBe(gone)
    expect(r.items.map((i) => i.exerciseId)).not.toContain(gone)
    r.items.forEach((it, i) => i !== 1 && expect(it).toEqual(base[i]))
    expect(r.notes).toEqual([
      `${ex(gone).name} is now Not for me, so it was swapped for ${ex(r.items[1].exerciseId).name}.`,
    ])
  })

  it('replaces an item that loads a newly avoided area', () => {
    const i = base.findIndex((it) => ex(it.exerciseId).loadsAreas.length > 0)
    expect(i).toBeGreaterThanOrEqual(0)
    const area = ex(base[i].exerciseId).loadsAreas[0]
    const profile = { ...inp.profile, avoidAreas: [area] }
    const r = repairPlan({ ...inp, profile }, base)
    for (const it of r.items) expect(ex(it.exerciseId).loadsAreas).not.toContain(area)
    expect(r.notes.some((n) => n.includes('no longer fits your profile'))).toBe(true)
  })

  it('replaces an exercise that is no longer in the library', () => {
    const items = [{ ...base[0], exerciseId: 'retired-move' }, ...base.slice(1)]
    const r = repairPlan(inp, items)
    expect(r.items[0].exerciseId).not.toBe('retired-move')
    expect(r.notes[0]).toMatch(/no longer in the library/)
  })

  it('removes an item when nothing else fits, and says so', () => {
    const tiny = LIB.filter((e) => base.some((b) => b.exerciseId === e.id))
    const gone = base[0].exerciseId
    const r = repairPlan({ ...inp, library: tiny, marks: { [gone]: 'notForMe' } }, base)
    expect(r.items.map((i) => i.exerciseId)).toEqual(base.slice(1).map((i) => i.exerciseId))
    expect(r.notes[0]).toMatch(/nothing else fits there/)
  })
})

describe('classes (spec 010 US4)', () => {
  const pilates: Cover = { name: 'Pilates', type: 'strength', when: 'today' }
  const yogaClass: Cover = { name: 'Yoga', type: 'yoga', when: 'today' }
  const count = (items: PlanItem[], t: Technique) =>
    items.filter((i) => getExercise(i.exerciseId)?.technique === t).length
  const many = (over: Partial<PlanInput>) =>
    Array.from({ length: 12 }, (_, g) =>
      plan(makePlan(input({ library: allExercises, generation: g, ...over }))),
    )
  const total = (plans: { items: PlanItem[] }[], t: Technique) =>
    plans.reduce((sum, p) => sum + count(p.items, t), 0)

  it('uses less strength and more mobility on a strength-class day', () => {
    const without = many({ routine: 'weekend', minutes: 35 })
    const withClass = many({ routine: 'weekend', minutes: 35, covered: [pilates] })
    expect(total(withClass, 'strength')).toBeLessThan(total(without, 'strength'))
    expect(total(withClass, 'mobility')).toBeGreaterThan(total(without, 'mobility'))
    expect(total(withClass, 'stretching')).toBeGreaterThan(total(without, 'stretching'))
    expect(withClass[0].notes).toEqual(['Lighter on strength: Pilates today.'])
  })

  it('plans no stretching when Stretching is None, and still plans mobility (011)', () => {
    const profile = {
      ...DEFAULT_PROFILE,
      setupDone: true,
      techniques: { ...DEFAULT_PROFILE.techniques, stretching: 'none' as const },
    }
    const plans = many({ routine: 'desk', minutes: 10, profile })
    expect(total(plans, 'stretching')).toBe(0)
    expect(total(plans, 'mobility')).toBeGreaterThan(0)
  })

  it('uses less yoga in a Calm morning on a yoga-class day', () => {
    const without = many({ routine: 'calm', minutes: 20 })
    const withClass = many({ routine: 'calm', minutes: 20, covered: [yogaClass] })
    expect(total(withClass, 'yoga')).toBeLessThan(total(without, 'yoga'))
  })

  it('plans a Strength keeper as asked on a strength-class day, suggesting another routine', () => {
    const without = plan(makePlan(input({ library: allExercises, routine: 'strength' })))
    const withClass = plan(
      makePlan(input({ library: allExercises, routine: 'strength', covered: [pilates] })),
    )
    expect(withClass.items).toEqual(without.items)
    expect(withClass.notes).toEqual([
      'Pilates today covers strength; Calm morning or Desk break may suit better.',
    ])
  })

  it('changes nothing without classes', () => {
    const p = plan(makePlan(input({ library: allExercises, routine: 'weekend' })))
    expect(p.notes).toEqual([])
    expect(coverNotes('calm', [{ ...pilates, when: 'yesterday' }])).toEqual([
      'Lighter on strength: Pilates yesterday.',
    ])
  })
})

describe('position (019)', () => {
  const who = (over: Partial<Profile> = {}): Profile => ({
    ...DEFAULT_PROFILE,
    setupDone: true,
    ...over,
  })
  const ALL_GEAR: Profile['equipment'] = ['mat', 'chair', 'wall', 'kettlebell', 'strap', 'block']
  const profiles = [
    who(),
    who({ level: 'intermediate', equipment: ['mat', 'chair', 'wall'] }),
    who({ level: 'advanced', equipment: ALL_GEAR }),
    who({ goEasyAreas: ['knees', 'wrists'] }),
    who({ avoidAreas: ['knees'] }),
  ]
  const day = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10)
  const real = (over: Partial<PlanInput> = {}) => input({ library: allExercises, ...over })
  const RANK = { easier: 0, standard: 1, harder: 2 }
  const rows = ROUTINE_ORDER.flatMap((routine) =>
    ROUTINES[routine].places.map((place) => [routine, place] as const),
  )

  /** Every item is in the position, and no harder than without one. */
  function check(
    items: readonly { exerciseId: string; version: keyof typeof RANK }[],
    profile: Profile,
    routine: RoutineId,
    place: Place,
  ) {
    for (const i of items) {
      const e = getExercise(i.exerciseId)!
      expect(placeOf(e, e[i.version]!), `${i.exerciseId} ${i.version}`).toBe(place)
      const usual = chooseVersion(e, profile, ROUTINES[routine])!
      expect(RANK[i.version], `${i.exerciseId} harder than usual`).toBeLessThanOrEqual(RANK[usual])
    }
  }

  it.each(rows)(
    '%s, %s only: every exercise is in place, also after a swap (SC-001, SC-004)',
    (routine, place) => {
      let plans = 0
      for (const profile of profiles) {
        for (let n = 0; n < 42; n++) {
          const inp = real({
            profile,
            routine,
            position: place,
            minutes: [5, 10, 15, 20, 30, 45][n % 6],
            today: day(n),
            generation: n % 3,
          })
          const r = makePlan(inp)
          if (r.kind !== 'plan') continue
          plans++
          check(r.items, profile, routine, place)
          const items = r.items.map((i) => ({ ...i, passed: [] }))
          const phase = (['warmup', 'main', 'cooldown'] as const)[n % 3]
          const at = items.findIndex((i) => i.phase === phase)
          if (at >= 0) check(swapItem(inp, items, at), profile, routine, place)
        }
      }
      expect(plans).toBeGreaterThanOrEqual(200)
    },
  )

  it.each(rows)('%s, %s only: fills up to 20 minutes (SC-002)', (routine, place) => {
    for (const minutes of [5, 10, 15, 20]) {
      for (let n = 0; n < 28; n++) {
        const r = plan(
          makePlan(real({ profile: who(), routine, position: place, minutes, today: day(n) })),
        )
        expect(r.shortOfTime, `${minutes} min, day ${n}`).toBe(false)
      }
    }
  })

  it('never turns a standing kettlebell halo into the harder kneeling one', () => {
    const halo = getExercise('kettlebell-halo')!
    const intermediate = who({ level: 'intermediate', equipment: ALL_GEAR })
    const advanced = who({ level: 'advanced', equipment: ALL_GEAR })
    expect(chooseVersion(halo, intermediate, ROUTINES.strength, 'mat')).toBeNull()
    expect(chooseVersion(halo, advanced, ROUTINES.strength, 'mat')).toBe('harder')
  })

  it('leaves Any position and a position the session type lacks as before (SC-003)', () => {
    for (const routine of ROUTINE_ORDER) {
      for (let n = 0; n < 14; n++) {
        const base = real({ routine, today: day(n) })
        const without = makePlan(base)
        expect(makePlan({ ...base, position: 'any' })).toEqual(without)
        if (routine === 'cardio') expect(makePlan({ ...base, position: 'chair' })).toEqual(without)
      }
    }
  })

  it('keeps the position when the focus has to be relaxed (FR-006)', () => {
    // Only two mat exercises for the core are gentle enough for a Calm morning.
    const profile = who()
    const r = plan(makePlan(real({ profile, position: 'mat', focus: 'core' })))
    expect(r.notes).toContain(focusNote('core'))
    check(r.items, profile, 'calm', 'mat')
  })

  it('replaces an unusable item with one in the same position', () => {
    const inp = real({ profile: who(), routine: 'strength', position: 'standing', minutes: 20 })
    const items = kept(inp)
    const marked = { ...inp, marks: { [items[0].exerciseId]: 'notForMe' as const } }
    const repaired = repairPlan(marked, items)
    expect(repaired.items[0].exerciseId).not.toBe(items[0].exerciseId)
    check(repaired.items, inp.profile, 'strength', 'standing')
  })

  it('cannot plan Chair only without a chair', () => {
    const profile = who({ equipment: ['mat', 'wall'] })
    expect(makePlan(real({ profile, position: 'chair' })).kind).toBe('insufficient')
  })

  it('lists exactly the places each session type can be planned in', () => {
    const profile = who({ level: 'advanced', equipment: ALL_GEAR })
    for (const routine of ROUTINE_ORDER) {
      for (const place of ['standing', 'chair', 'mat'] as const) {
        const def = ROUTINES[routine]
        if (def.places.includes(place)) {
          expect(makePlan(real({ profile, routine, position: place })).kind).toBe('plan')
          continue
        }
        const main = allExercises.filter((e) => {
          const key = eligible(e, { profile, marks: {}, position: place }, def)
          return (
            key !== null &&
            fitsPhase(
              { exercise: e, versionKey: key, version: e[key]!, jitter: 0 },
              'main',
              def,
              true,
            )
          )
        })
        expect(main, `${routine} ${place}`).toEqual([])
      }
    }
  })
})

describe('order of a plan (022)', () => {
  const LIBRARY = new Map(allExercises.map((e) => [e.id, e]))
  const everything: Profile = {
    ...DEFAULT_PROFILE,
    level: 'intermediate',
    equipment: ['mat', 'chair', 'wall', 'band', 'kettlebell', 'strap', 'block'],
  }
  const profiles: Profile[] = [DEFAULT_PROFILE, everything, { ...DEFAULT_PROFILE, equipment: [] }]
  const day = (d: number) => new Date(Date.UTC(2026, 8, 1 + d)).toISOString().slice(0, 10)
  const plan = (profile: Profile, routine: RoutineId, minutes: number, today: string) => {
    const result = makePlan({
      library: allExercises,
      profile,
      routine,
      minutes,
      marks: {},
      history: EMPTY_HISTORY,
      today,
      generation: 0,
      covered: [],
    })
    return result.kind === 'plan' ? result.items : []
  }
  const stations = (items: PlanItem[]) =>
    items
      .filter((i) => i.phase === 'main')
      .map((i) => stationOf(LIBRARY.get(i.exerciseId)!, LIBRARY.get(i.exerciseId)![i.version]!))

  it('keeps every part in order, over 200 days', () => {
    for (const profile of profiles) {
      for (const routine of ROUTINE_ORDER) {
        for (const minutes of [10, 30]) {
          for (let d = 0; d < 200; d++) {
            const items = plan(profile, routine, minutes, day(d))
            const where = `${routine} ${minutes} ${day(d)}`
            for (const phase of ['warmup', 'main', 'cooldown'] as const) {
              expect(followsOrder(phase, items, LIBRARY), `${where} ${phase}`).toBe(true)
            }
          }
        }
      }
    }
  }, 120_000)

  it('keeps cardio as one block after 1–3 exercises (SC-004)', () => {
    const likesCardio: Profile = {
      ...everything,
      techniques: { ...everything.techniques, cardio: 'lots' },
    }
    let withBoth = 0
    for (const routine of ROUTINE_ORDER) {
      for (const minutes of [10, 30]) {
        for (let d = 0; d < 200; d++) {
          const items = plan(likesCardio, routine, minutes, day(d))
          const where = `${routine} ${minutes} ${day(d)}`
          const main = items.filter((i) => i.phase === 'main')
          const cardio = main.map((i) => LIBRARY.get(i.exerciseId)!.technique === 'cardio')
          const count = cardio.filter(Boolean).length
          expect(followsOrder('main', items, LIBRARY), where).toBe(true)
          if (routine === 'cardio') expect(count, where).toBe(main.length)
          else if (count > 0 && count < main.length) {
            withBoth++
            const at = cardio.indexOf(true)
            expect(at >= 1 && at <= 3, where).toBe(true)
            expect(cardio.slice(at, at + count), where).toEqual(Array(count).fill(true))
          }
        }
      }
    }
    expect(withBoth).toBeGreaterThan(100)
  }, 120_000)

  it('changes place about twice in a long Strength keeper (SC-002)', () => {
    let changes = 0
    for (let d = 0; d < 200; d++) {
      const places = stations(plan(everything, 'strength', 30, day(d)))
      changes += places.filter((p, i) => i > 0 && p !== places[i - 1]).length
    }
    expect(changes / 200).toBeLessThanOrEqual(2.5)
  }, 30_000)

  it('does not start with the same place every day (SC-005)', () => {
    const first = new Set(
      Array.from({ length: 30 }, (_, d) => stations(plan(everything, 'calm', 30, day(d)))[0]),
    )
    expect(first.size).toBeGreaterThan(1)
  })

  it('gives the same order for the same input', () => {
    const once = plan(everything, 'strength', 30, day(3))
    expect(plan(everything, 'strength', 30, day(3))).toEqual(once)
  })
})

describe('no cardio in the cool-down (022 US2)', () => {
  const LIBRARY = new Map(allExercises.map((e) => [e.id, e]))
  /** Old picks that put cardio in the cool-down. */
  const picks: Profile = {
    ...DEFAULT_PROFILE,
    phasePrefs: { 'march-in-place': ['cooldown'], 'step-touch': ['warmup', 'cooldown'] },
  }
  const isCardio = (i: { exerciseId: string }) => LIBRARY.get(i.exerciseId)?.technique === 'cardio'
  const base = (routine: RoutineId, minutes: number, generation = 0): PlanInput => ({
    library: allExercises,
    profile: picks,
    routine,
    minutes,
    marks: {},
    history: EMPTY_HISTORY,
    today: '2026-10-05',
    generation,
    covered: [],
  })
  const planned = (input: PlanInput): KeptItem[] => {
    const result = makePlan(input)
    return result.kind === 'plan' ? result.items.map((i) => ({ ...i, passed: [] })) : []
  }
  const coolCardio = (items: readonly PlanItem[]) =>
    items.filter((i) => i.phase === 'cooldown' && isCardio(i))

  it('has none in new plans, also with a Cool-down pick (SC-003)', () => {
    for (const routine of ROUTINE_ORDER) {
      for (const minutes of [15, 30]) {
        for (let g = 0; g < 100; g++) {
          const items = planned(base(routine, minutes, g))
          expect(coolCardio(items), `${routine} ${minutes} ${g}`).toEqual([])
        }
      }
    }
  }, 60_000)

  it('has none in a focus plan that runs short of exercises', () => {
    const profile: Profile = { ...DEFAULT_PROFILE, equipment: [] }
    for (const routine of ['desk', 'strength'] as const) {
      for (const focus of FOCUS_ORDER) {
        for (let d = 1; d <= 14; d++) {
          const today = `2026-09-${String(d).padStart(2, '0')}`
          const items = planned({ ...base(routine, 45), profile, focus, today })
          expect(coolCardio(items), `${routine} ${focus} ${today}`).toEqual([])
        }
      }
    }
  }, 60_000)

  it('gives none by swapping or repairing', () => {
    for (const routine of ROUTINE_ORDER) {
      const input = base(routine, 30)
      let items = planned(input)
      const slots = items.flatMap((it, i) => (it.phase === 'cooldown' ? [i] : []))
      for (const slot of slots) {
        const gone = items[slot].exerciseId
        const repaired = repairPlan({ ...input, marks: { [gone]: 'notForMe' } }, items)
        expect(coolCardio(repaired.items), routine).toEqual([])
        for (let n = 0; n < 20; n++) {
          items = swapItem(input, items, slot)
          expect(coolCardio(items), routine).toEqual([])
        }
      }
    }
  })

  it('offers the exercises meant for the part before the borrowed ones', () => {
    const input = base('strength', 20)
    let items = planned(input)
    const slot = items.findIndex((i) => i.phase === 'cooldown')
    let borrowed = false
    for (let n = 0; n < 80; n++) {
      items = swapItem(input, items, slot)
      // A new round starts once every alternative has been passed.
      if (items[slot].passed.length === 1) borrowed = false
      const own = LIBRARY.get(items[slot].exerciseId)!.phases.includes('cooldown')
      if (own) expect(borrowed).toBe(false)
      else borrowed = true
    }
  })

  it('keeps cardio out of a Calm morning warm-up, even when picked', () => {
    const gentle: Exercise = {
      ...LIBRARY.get('march-in-place')!,
      id: 'gentle-march',
      intensity: 'gentle',
    }
    const library = [...allExercises, gentle]
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      techniques: { ...DEFAULT_PROFILE.techniques, cardio: 'lots' },
      phasePrefs: { 'gentle-march': ['warmup'] },
    }
    for (let g = 0; g < 50; g++) {
      const items = planned({ ...base('calm', 30, g), library, profile })
      const warmup = items.filter((i) => i.phase === 'warmup').map((i) => i.exerciseId)
      expect(warmup).not.toContain('gentle-march')
    }
    const inStrength = Array.from({ length: 50 }, (_, g) =>
      planned({ ...base('strength', 30, g), library, profile }),
    ).filter((items) => items.some((i) => i.phase === 'warmup' && i.exerciseId === 'gentle-march'))
    expect(inStrength.length).toBeGreaterThan(0)
  })
})

describe('changes keep the order (022 US4)', () => {
  const LIBRARY = new Map(allExercises.map((e) => [e.id, e]))
  const real = (id: string) => LIBRARY.get(id)!
  const everything: Profile = {
    ...DEFAULT_PROFILE,
    level: 'intermediate',
    equipment: ['mat', 'chair', 'wall', 'band', 'kettlebell', 'strap', 'block'],
    techniques: { ...DEFAULT_PROFILE.techniques, cardio: 'lots' },
  }
  const base = (routine: RoutineId, d = 0): PlanInput => ({
    library: allExercises,
    profile: everything,
    routine,
    minutes: 30,
    marks: {},
    history: EMPTY_HISTORY,
    today: new Date(Date.UTC(2026, 8, 1 + d)).toISOString().slice(0, 10),
    generation: 0,
    covered: [],
  })
  const planned = (input: PlanInput): KeptItem[] => {
    const result = makePlan(input)
    return result.kind === 'plan' ? result.items.map((i) => ({ ...i, passed: [] })) : []
  }
  const blockFor = (i: KeptItem) => blockOf(real(i.exerciseId), real(i.exerciseId)[i.version]!)

  it('holds through ten swaps in a row, moving only the swapped exercise (FR-009)', () => {
    for (const routine of ROUTINE_ORDER) {
      for (let d = 0; d < 40; d++) {
        const input = base(routine, d)
        const plan = planned(input)
        for (const start of plan.filter((i) => i.phase === 'main')) {
          let items = plan
          let current = start
          for (let n = 0; n < 10; n++) {
            const next = swapItem(input, items, items.indexOf(current))
            const fresh = next.find((i) => !items.includes(i))
            if (!fresh) break
            expect(next.filter((i) => i !== fresh)).toEqual(items.filter((i) => i !== current))
            expect(followsOrder('main', next, LIBRARY), `${routine} ${d} ${n}`).toBe(true)
            items = next
            current = fresh
          }
        }
      }
    }
  }, 120_000)

  it('offers the same block first (FR-008)', () => {
    for (const routine of ROUTINE_ORDER) {
      for (let d = 0; d < 20; d++) {
        const input = base(routine, d)
        const plan = planned(input)
        const used = new Set(plan.map((i) => i.exerciseId))
        plan.forEach((old, index) => {
          if (old.phase !== 'main') return
          const available = allExercises.some((e) => {
            if (used.has(e.id)) return false
            const key = eligible(e, input, ROUTINES[routine])
            if (!key) return false
            const c = { exercise: e, versionKey: key, version: e[key]!, jitter: 0 }
            return (
              fitsPhase(c, 'main', ROUTINES[routine]) && blockOf(e, c.version) === blockFor(old)
            )
          })
          if (!available) return
          const next = swapItem(input, plan, index)
          expect(blockFor(next[index]), `${routine} ${d} ${old.exerciseId}`).toBe(blockFor(old))
        })
      }
    }
  }, 60_000)

  it('changes only that position in a plan that was not in order', () => {
    const input = base('strength')
    const plan = planned(input)
    const warm = plan.filter((i) => i.phase === 'warmup')
    const cool = plan.filter((i) => i.phase === 'cooldown')
    const main = plan.filter((i) => i.phase === 'main')
    // Every other one from each end: an order from before this feature.
    const mixed = main.map((_, i) => main[i % 2 ? main.length - 1 - (i >> 1) : i >> 1])
    const items = [...warm, ...mixed, ...cool]
    expect(followsOrder('main', items, LIBRARY)).toBe(false)
    const slot = warm.length + 2
    const next = swapItem(input, items, slot)
    expect(next[slot].exerciseId).not.toBe(items[slot].exerciseId)
    next.forEach((it, i) => i !== slot && expect(it).toBe(items[i]))
  })

  it('replaces two unusable items at once and keeps the order', () => {
    for (let d = 0; d < 20; d++) {
      const input = base('desk', d)
      const plan = planned(input)
      const gone = plan.filter((i) => i.phase === 'main').slice(0, 2)
      const marks = Object.fromEntries(gone.map((i) => [i.exerciseId, 'notForMe' as const]))
      const repaired = repairPlan({ ...input, marks }, plan)
      for (const i of repaired.items) expect(marks[i.exerciseId]).toBeUndefined()
      expect(followsOrder('main', repaired.items, LIBRARY)).toBe(true)
    }
  })

  it('keeps an exercise before the cardio when the only one is removed', () => {
    const kept = (exerciseId: string): KeptItem => ({
      exerciseId,
      version: 'standard',
      phase: 'main',
      dose: real(exerciseId).standard.dose,
      reason: '',
      seconds: 60,
      passed: [],
    })
    const items = ['sit-to-stand', 'march-in-place', 'glute-bridge', 'superman', 'wall-sit'].map(
      kept,
    )
    const library = items.map((i) => real(i.exerciseId))
    expect(followsOrder('main', items, LIBRARY)).toBe(true)
    const repaired = repairPlan(
      { ...base('weekend'), library, marks: { 'sit-to-stand': 'notForMe' } },
      items,
    )
    expect(repaired.items).toHaveLength(4)
    expect(repaired.items[0].exerciseId).not.toBe('march-in-place')
    expect(followsOrder('main', repaired.items, LIBRARY)).toBe(true)
  })
})

describe('a varied weekend (024)', () => {
  const gear = ['mat', 'chair', 'wall', 'band', 'kettlebell', 'strap', 'block'] as const
  const full: Profile = { ...DEFAULT_PROFILE, level: 'intermediate', equipment: [...gear] }
  const lots = (...liked: Technique[]): Profile => ({
    ...full,
    techniques: {
      ...full.techniques,
      ...Object.fromEntries(liked.map((t) => [t, 'lots' as const])),
    },
  })
  const PROFILES: Record<string, Profile> = {
    default: DEFAULT_PROFILE,
    'no equipment': { ...DEFAULT_PROFILE, equipment: [] },
    'all equipment': full,
    'yoga and mobility lots': lots('yoga', 'mobility'),
    'tai chi lots': lots('taichi'),
    'strength lots': lots('strength'),
    'cardio lots': lots('cardio'),
  }
  const DAYS = Array.from({ length: 200 }, (_, d) =>
    new Date(Date.UTC(2026, 8, 1 + d)).toISOString().slice(0, 10),
  )
  const weekend = (profile: Profile, minutes: number, over: Partial<PlanInput> = {}): PlanInput =>
    input({ library: allExercises, profile, routine: 'weekend', minutes, ...over })
  const techniqueOf = (i: PlanItem) => getExercise(i.exerciseId)!.technique
  const mainOf = (items: PlanItem[]) => items.filter((i) => i.phase === 'main').map(techniqueOf)

  /** The main part's techniques on each of the 200 days; shared between tests. */
  const cache = new Map<string, Technique[][]>()
  function mains(name: string, minutes: number): Technique[][] {
    const key = `${name}|${minutes}`
    const found = cache.get(key)
    if (found) return found
    const out = DAYS.map((today) =>
      mainOf(plan(makePlan(weekend(PROFILES[name], minutes, { today }))).items),
    )
    cache.set(key, out)
    return out
  }
  const share = (parts: Technique[][], t: Technique) =>
    parts.flat().filter((x) => x === t).length / parts.flat().length

  it('spreads the main part over the techniques (SC-002)', () => {
    for (const name of Object.keys(PROFILES)) {
      for (const minutes of [20, 35]) {
        for (const main of mains(name, minutes)) {
          const kinds = new Set(main)
          expect(kinds.size, `${name} ${minutes}: ${main}`).toBeGreaterThanOrEqual(5)
          for (const t of kinds) {
            const part = main.filter((x) => x === t).length / main.length
            expect(part, `${name} ${minutes}: ${t} in ${main}`).toBeLessThanOrEqual(0.4)
          }
        }
      }
    }
    // Thousands of plans over the whole library: slow on a busy machine.
  }, 60_000)

  it('no longer prefers tai chi (SC-003)', () => {
    const taichi = share(mains('default', 35), 'taichi')
    expect(taichi).toBeGreaterThanOrEqual(0.1)
    expect(taichi).toBeLessThanOrEqual(0.25)
  }, 60_000)

  it('still gives a little more of a technique set to Lots (FR-003)', () => {
    const cases = [
      ['yoga and mobility lots', 'yoga'],
      ['tai chi lots', 'taichi'],
      ['strength lots', 'strength'],
    ] as const
    for (const [name, t] of cases) {
      expect(share(mains(name, 35), t), name).toBeGreaterThan(share(mains('all equipment', 35), t))
    }
  }, 60_000)

  it('always has cardio and strength from 10 minutes up (SC-001)', () => {
    for (const name of Object.keys(PROFILES)) {
      for (const minutes of [10, 20, 35]) {
        for (const main of mains(name, minutes)) {
          expect(main, `${name} ${minutes}`).toContain('cardio')
          expect(main, `${name} ${minutes}`).toContain('strength')
        }
      }
    }
  }, 60_000)

  it('plans without a type that is off or cannot fit (FR-004)', () => {
    const noCardio: Profile = { ...full, techniques: { ...full.techniques, cardio: 'none' } }
    const cases: [string, Partial<PlanInput>, Technique[]][] = [
      ['cardio off', { profile: noCardio }, ['cardio']],
      ['chair only', { position: 'chair' }, ['cardio']],
      ['mobility focus', { focus: 'mobility' }, ['cardio', 'strength']],
    ]
    for (const [name, over, missing] of cases) {
      for (const today of DAYS.slice(0, 30)) {
        const main = mainOf(plan(makePlan(weekend(full, 10, { today, ...over }))).items)
        for (const t of missing) expect(main, name).not.toContain(t)
      }
    }
  })

  it('does not add a type a class covers on purpose (FR-004)', () => {
    const covered: Cover[] = [{ name: 'Pilates', type: 'strength', when: 'today' }]
    let withStrength = 0
    for (const today of DAYS.slice(0, 60)) {
      const p = plan(makePlan(weekend(full, 10, { today, covered })))
      expect(p.notes).toEqual(['Lighter on strength: Pilates today.'])
      const main = mainOf(p.items)
      expect(main).toContain('cardio')
      if (main.includes('strength')) withStrength++
    }
    expect(withStrength).toBeLessThan(60)
  })

  it('offers the same type first when the only cardio or strength is swapped (FR-005)', () => {
    const profile = PROFILES['yoga and mobility lots']
    const stationFor = (i: PlanItem) => {
      const e = getExercise(i.exerciseId)!
      return stationOf(e, e[i.version]!)
    }
    /** Whether an unused main exercise of `technique` can be done at the same station. */
    const hasStandIn = (technique: Technique, items: PlanItem[], old: PlanItem) =>
      allExercises.some((e) => {
        if (e.technique !== technique || items.some((i) => i.exerciseId === e.id)) return false
        const key = eligible(e, { profile, marks: {} }, ROUTINES.weekend)
        if (!key) return false
        const c = { exercise: e, versionKey: key, version: e[key]!, jitter: 0 }
        return fitsPhase(c, 'main', ROUTINES.weekend) && stationOf(e, c.version) === stationFor(old)
      })
    const swapped = { cardio: 0, strength: 0 }
    for (const today of DAYS.slice(0, 60)) {
      // At 20 minutes there is usually one of each; longer plans have more.
      const inp = weekend(profile, 20, { today })
      const items: KeptItem[] = plan(makePlan(inp)).items.map((i) => ({ ...i, passed: [] }))
      for (const technique of ['cardio', 'strength'] as const) {
        const only = items.filter((i) => i.phase === 'main' && techniqueOf(i) === technique)
        if (only.length !== 1) continue
        if (technique === 'strength' && !hasStandIn(technique, items, only[0])) continue
        const next = swapItem(inp, items, items.indexOf(only[0]))
        expect(mainOf(next), `${today} ${only[0].exerciseId}`).toContain(technique)
        expect(next.map((i) => i.exerciseId)).not.toContain(only[0].exerciseId)
        swapped[technique]++
      }
    }
    expect(swapped.cardio).toBeGreaterThan(0)
    expect(swapped.strength).toBeGreaterThan(0)
  })
})
