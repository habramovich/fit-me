// The session planner: a pure, deterministic function (spec 003 FR-005–FR-014, research R2).
import type { Marks } from '../data/repo/marks'
import { estimateSeconds } from '../exercises'
import { FOCUS_WORD, focusFit, type Focus } from '../exercises/focus'
import { pickedParts } from '../exercises/parts'
import { placeOf, type PositionChoice } from '../exercises/position'
import {
  BODY_AREA_LABEL,
  TECHNIQUE_LABEL,
  type BodyArea,
  type Dose,
  type Exercise,
  type Level,
  type Phase,
  type Technique,
  type Version,
  type VersionKey,
} from '../exercises/types'
import type { Amount, Profile, RoutineId } from '../profile/types'
import { arrange, blockOf, followsOrder, positionFor, rearrangeMain } from './order'
import { hashSeed, seededRandom } from './random'
import { ROUTINES, ROUTINE_ORDER, type RoutineDef } from './routines'

export interface HistorySummary {
  /** Exercises done in the sessions read (about 14 days). */
  done: string[]
  /** Exercises done yesterday. */
  yesterday: string[]
  /** Exercises done in the last 7 days. */
  recent: string[]
}

export const EMPTY_HISTORY: HistorySummary = { done: [], yesterday: [], recent: [] }

/** A class that covers a technique for today's plan (spec 010 US4, research R6). */
export interface Cover {
  name: string
  type: Technique
  when: 'today' | 'yesterday'
}

export interface PlanInput {
  library: readonly Exercise[]
  profile: Profile
  routine: RoutineId
  minutes: number
  marks: Marks
  history: HistorySummary
  /** YYYY-MM-DD, part of the seed so each day differs. */
  today: string
  /** Seed counter of a kept plan: +1 per Reshuffle or new plan (spec 006 R3). */
  generation: number
  /** Classes covering a technique today (spec 010 US4); empty without a schedule. */
  covered: readonly Cover[]
  /** A body focus for the session (spec 013); absent or `full` plans as before. */
  focus?: Focus
  /** Plan the whole session in one position (spec 019); absent or `any` plans as before. */
  position?: PositionChoice
}

/** The focus a plan is made with: Cardio ignores it. */
export function effectiveFocus(input: Pick<PlanInput, 'focus' | 'routine'>): Focus {
  return input.routine === 'cardio' ? 'full' : (input.focus ?? 'full')
}

/** The position a plan is made with: Any when the session type can't be planned there. */
export function effectivePosition(input: Pick<PlanInput, 'position' | 'routine'>): PositionChoice {
  const p = input.position ?? 'any'
  return p !== 'any' && ROUTINES[input.routine].places.includes(p) ? p : 'any'
}

/** Below this many main-capable exercises that fit a focus, the plan mixes in others (013 FR-005). */
const FOCUS_MIN = 3

/** The note on a plan that couldn't be built wholly around its focus. */
export function focusNote(focus: Focus): string {
  return `Few ${FOCUS_WORD[focus]} exercises fit your equipment and settings, so some others are mixed in.`
}

export interface PlanItem {
  exerciseId: string
  version: VersionKey
  dose: Dose
  phase: Phase
  reason: string
  seconds: number
}

/** A plan item as kept (spec 006): `passed` lists exercises already swapped away from the slot. */
export interface KeptItem extends PlanItem {
  passed: string[]
}

export type PlanResult =
  | {
      kind: 'plan'
      items: PlanItem[]
      totalSeconds: number
      shortOfTime: boolean
      /** Why the plan differs from usual, e.g. a class today (spec 010). */
      notes: string[]
    }
  | { kind: 'insufficient'; routine: RoutineId; suggestion: RoutineId | null }

const PHASES: Phase[] = ['warmup', 'main', 'cooldown']
const AMOUNT_WEIGHT: Record<Amount, number> = { none: 0, some: 1, lots: 2 }
const MIN_CANDIDATES = 3
const PHASE_WORD: Record<Phase, string> = { warmup: 'warm-up', main: 'main', cooldown: 'cool-down' }
/** Outweighs every other term: a guaranteed technique is picked first and trimmed last (024). */
const MISSING_FROM_MIX = 100

/**
 * Which exercises are in the plan, by part. An exercise preferred in both warm-up and cool-down
 * may be used once in each (e.g. cat-cow to open and close a session).
 */
class Usage {
  private parts = new Map<string, Phase[]>()
  canUse(c: Candidate, phase: Phase): boolean {
    const uses = this.parts.get(c.exercise.id)
    if (!uses || uses.length === 0) return true
    const bookends = c.prefs?.includes('warmup') && c.prefs.includes('cooldown')
    return Boolean(
      bookends && phase !== 'main' && !uses.includes(phase) && uses.every((p) => p !== 'main'),
    )
  }
  add(id: string, phase: Phase): void {
    this.parts.set(id, [...(this.parts.get(id) ?? []), phase])
  }
  remove(id: string, phase: Phase): void {
    const uses = this.parts.get(id) ?? []
    const i = uses.indexOf(phase)
    if (i >= 0) uses.splice(i, 1)
  }
}

export interface Candidate {
  exercise: Exercise
  versionKey: VersionKey
  version: Version
  jitter: number
  /** The person's preferred parts for this exercise (spec 004 FR-009). */
  prefs?: Phase[]
}

// ---------- Eligibility ----------

function positionOf(e: Exercise, v: Version) {
  return v.position ?? e.position
}

function equipmentOf(e: Exercise, v: Version) {
  return v.equipment ?? e.equipment
}

const LEVEL_RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 }

const VERSION_RANK: Record<VersionKey, number> = { easier: 0, standard: 1, harder: 2 }

/**
 * Picks the version for this person and routine, or null if none fits. A go-easy area, or an
 * exercise above the person's level, prefers the easier version (012). With a position (019), the
 * version must be done there and may not be harder than the usual one.
 */
export function chooseVersion(
  e: Exercise,
  profile: Profile,
  routine: RoutineDef,
  position: PositionChoice = 'any',
): VersionKey | null {
  const goEasy = e.loadsAreas.some((a) => profile.goEasyAreas.includes(a))
  let preferred: VersionKey[]
  const aboveLevel = LEVEL_RANK[e.level] > LEVEL_RANK[profile.level]
  if (goEasy || aboveLevel) preferred = ['easier', 'standard']
  else if (profile.level === 'advanced') preferred = ['harder', 'standard', 'easier']
  else preferred = ['standard', 'easier', 'harder']
  // Cardio below advanced: low-impact only when there is a choice (FR-009), keeping the usual
  // order among low-impact versions (standard before easier unless going easy).
  if (e.technique === 'cardio' && profile.level !== 'advanced') {
    const all: VersionKey[] = [...preferred, ...(['easier', 'standard', 'harder'] as const)]
    const low = [...new Set(all)].filter((k) => e[k]?.lowImpact)
    if (low.length > 0) preferred = low
  }
  const have = new Set<string>(['none', ...profile.equipment])
  const fits = (key: VersionKey) => {
    const v = e[key]
    if (!v) return false
    const equipment = equipmentOf(e, v)
    if (!equipment.every((q) => have.has(q))) return false
    if (routine.positions && !routine.positions.includes(positionOf(e, v))) return false
    return !routine.equipment || equipment.every((q) => routine.equipment!.includes(q))
  }
  const usual = preferred.find(fits)
  if (!usual) return null
  if (position === 'any') return usual
  return (
    preferred.find(
      (key) =>
        fits(key) && VERSION_RANK[key] <= VERSION_RANK[usual] && placeOf(e, e[key]!) === position,
    ) ?? null
  )
}

/** The version of `e` this person can use in `routine`, or null if the exercise is out. */
export function eligible(
  e: Exercise,
  input: Pick<PlanInput, 'profile' | 'marks' | 'position'>,
  routine: RoutineDef,
): VersionKey | null {
  const { profile, marks } = input
  if (marks[e.id] === 'notForMe') return null
  if (profile.techniques[e.technique] === 'none') return null
  if (e.loadsAreas.some((a) => profile.avoidAreas.includes(a))) return null
  if (
    !routine.intensities.includes(e.intensity) &&
    !(e.intensity === 'vigorous' && profile.level === 'advanced')
  )
    return null
  return chooseVersion(e, profile, routine, input.position ?? 'any')
}

/**
 * Whether a candidate can go in a phase. `relaxed` lets a phase borrow exercises listed for other
 * phases when it has none of its own (e.g. a Calm morning's main part from gentle warm-up moves).
 */
export function fitsPhase(
  c: Candidate,
  phase: Phase,
  routine: RoutineDef,
  relaxed = false,
): boolean {
  // Cardio never cools a session down, nor warms up a Calm morning (022), whatever the picks say.
  if (
    c.exercise.technique === 'cardio' &&
    (phase === 'cooldown' || (phase === 'warmup' && routine.id === 'calm'))
  )
    return false
  if (routine.mainTechniques) {
    const isMainTech = routine.mainTechniques.includes(c.exercise.technique)
    if (phase === 'main' ? !isMainTech : isMainTech) return false
  }
  if (c.prefs) return c.prefs.includes(phase)
  return relaxed || c.exercise.phases.includes(phase)
}

// ---------- Classes (spec 010 US4, research R6) ----------

/** The technique a routine is built around: a class of that type doesn't lighten it. */
const BUILT_AROUND: Partial<Record<RoutineId, Technique>> = {
  strength: 'strength',
  cardio: 'cardio',
}
const OTHER_ROUTINES: Partial<Record<RoutineId, [RoutineId, RoutineId]>> = {
  strength: ['calm', 'desk'],
  cardio: ['calm', 'weekend'],
}
const COVERED_PENALTY = 2.5
const MOBILITY_AFTER_STRENGTH = 1

/** Score change from today's classes: covered techniques less, mobility and stretching after strength. */
function coverAdjustment(
  technique: Technique,
  covered: readonly Cover[],
  routine: RoutineDef,
): number {
  let s = 0
  for (const c of covered) {
    if (c.type === BUILT_AROUND[routine.id]) continue
    if (c.type === technique) s -= COVERED_PENALTY
    if (c.type === 'strength' && (technique === 'mobility' || technique === 'stretching'))
      s += MOBILITY_AFTER_STRENGTH
  }
  return s
}

/** Notes naming the classes a plan takes into account. */
export function coverNotes(routineId: RoutineId, covered: readonly Cover[]): string[] {
  return covered.map((c) => {
    const tech = TECHNIQUE_LABEL[c.type].toLowerCase()
    if (c.type === BUILT_AROUND[routineId]) {
      const [a, b] = OTHER_ROUTINES[routineId]!
      return `${c.name} ${c.when} covers ${tech}; ${ROUTINES[a].name} or ${ROUTINES[b].name} may suit better.`
    }
    return `Lighter on ${tech}: ${c.name} ${c.when}.`
  })
}

// ---------- Scoring ----------

interface PickState {
  phase: Phase
  newCount: number
  mainCount: number
  mainStrengthCount: number
  /** The technique of each main exercise so far. */
  mainTechniques: Technique[]
  firstOfPhase: boolean
}

interface Scored {
  score: number
  reason: string
}

function score(
  c: Candidate,
  input: PlanInput,
  routine: RoutineDef,
  st: PickState,
  recentAreas: Set<BodyArea>,
): Scored {
  const { profile, marks, history } = input
  const e = c.exercise
  const reasons: [number, string][] = []
  let s = 1 + c.jitter

  if (c.prefs?.includes(st.phase)) {
    s += 1.5
    reasons.push([2.6, `Your ${PHASE_WORD[st.phase]} pick`])
  }

  const tech = AMOUNT_WEIGHT[profile.techniques[e.technique]]
  s += tech
  s += coverAdjustment(e.technique, input.covered, routine)
  if (tech === 2) reasons.push([1.2, `${TECHNIQUE_LABEL[e.technique]}, which you like`])
  s += routine.techniqueBoost[e.technique] ?? 0
  if (routine.mainMix && st.phase === 'main') {
    // The more of a technique the main part has, the less likely another one is (024).
    const same = st.mainTechniques.filter((t) => t === e.technique).length
    s -= same
    // A class today or yesterday already covers its technique, so it isn't added on purpose.
    const covered = input.covered.some((c) => c.type === e.technique)
    if (same === 0 && !covered && routine.mainMix.includes(e.technique)) s += MISSING_FROM_MIX
  }

  const sessionFocus = effectiveFocus(input)
  if (sessionFocus !== 'full') {
    const fit = focusFit(e, sessionFocus)
    if (fit > 0) {
      s += st.phase === 'main' ? (fit === 2 ? 4.5 : 0.5) : 1.5
      reasons.push([3, `Today's focus: ${FOCUS_WORD[sessionFocus]}`])
    }
  }

  const focusHits = e.worksAreas.filter((a) => profile.focusAreas.includes(a))
  if (focusHits.length) {
    s += Math.min(2, focusHits.length) * 1.5
    reasons.push([
      2 + focusHits.length * 0.1,
      `Focus: ${focusHits
        .slice(0, 2)
        .map((a) => BODY_AREA_LABEL[a])
        .join(' and ')}`,
    ])
  }

  if (marks[e.id] === 'favourite') {
    s += 1.5
    reasons.push([1.9, 'Favourite'])
  }

  const routineHits = e.worksAreas.filter((a) => routine.areaBoost.includes(a))
  if (routineHits.length) {
    s += 1
    reasons.push([1.1, `${routine.name}: ${BODY_AREA_LABEL[routineHits[0]]}`])
  }

  const known = history.done.includes(e.id) || marks[e.id] === 'favourite'
  if (!known) {
    if (profile.tryNew === 'new') {
      s += 2.5
      reasons.push([2.5, 'New for you'])
    } else if (profile.tryNew === 'mix') {
      if (st.newCount < 2) {
        s += 2
        reasons.push([2.4, 'New for you'])
      } else s -= 0.5
    } else s -= 2
  }

  if (st.phase === 'main' && history.yesterday.includes(e.id)) s -= 2
  if (history.recent.includes(e.id)) s -= 0.5
  if (e.worksAreas.some((a) => !recentAreas.has(a))) {
    s += 0.7
    reasons.push([
      0.8,
      `Variety: ${BODY_AREA_LABEL[e.worksAreas.find((a) => !recentAreas.has(a))!]}`,
    ])
  }

  const strengthLike = e.technique === 'strength' || e.tags.includes('balance')
  if (
    routine.id === 'strength' &&
    st.phase === 'main' &&
    strengthLike &&
    st.mainStrengthCount * 2 <= st.mainCount + 1
  ) {
    s += 3
    reasons.push([1.5, e.tags.includes('balance') ? 'Balance' : 'Strength'])
  }

  if (
    routine.id === 'calm' &&
    e.tags.includes('breathing') &&
    (st.phase === 'cooldown' || (st.phase === 'warmup' && st.firstOfPhase))
  ) {
    s += 3
    reasons.push([1.6, 'Calm, with the breath'])
  }

  const older =
    profile.ageRange === '50s' || profile.ageRange === '60s' || profile.ageRange === '70plus'
  if (
    e.tags.includes('boneLoading') &&
    (profile.goals.includes('boneStrength') || (older && routine.id === 'strength'))
  ) {
    s += 1.5
    reasons.push([1.7, 'Bone strength'])
  }
  if (e.tags.includes('balance') && profile.goals.includes('balance')) {
    s += 1
    reasons.push([1.3, 'Balance'])
  }

  reasons.sort((a, b) => b[0] - a[0])
  return { score: s, reason: reasons[0]?.[1] ?? `${TECHNIQUE_LABEL[e.technique]} for balance` }
}

// ---------- Doses and time ----------

function secondsFor(v: Version, dose: Dose): number {
  return estimateSeconds({ ...v, dose })
}

/**
 * Scales a dose by `factor`, keeping reps or seconds inside the recommended range. Sets may change
 * by one only when `allowSets` (main part); warm-up and cool-down keep their sets.
 */
export function scaleDose(dose: Dose, factor: number, allowSets: boolean): Dose {
  const [min, max] = dose.range
  if (dose.kind === 'time') {
    const s = Math.round((dose.seconds * factor) / 5) * 5
    return { ...dose, seconds: Math.min(max, Math.max(min, s)) }
  }
  let sets = dose.sets
  let f = factor
  if (allowSets && f > 1.45 && sets < 3) {
    f = (f * sets) / (sets + 1)
    sets += 1
  } else if (allowSets && f < 0.7 && sets > 1) {
    f = (f * sets) / (sets - 1)
    sets -= 1
  }
  const reps = Math.min(max, Math.max(min, Math.round(dose.reps * f)))
  return { ...dose, reps, sets }
}

// ---------- Main ----------

interface Context {
  routine: RoutineDef
  pool: Candidate[]
  usable: Candidate[]
  byId: Map<string, Exercise>
  recentAreas: Set<BodyArea>
  /** The session's focus (Full body when none or Cardio). */
  focus: Focus
  /** Too few exercises fit the focus: the main part is mixed rather than filtered. */
  focusFallback: boolean
}

/** Whether a candidate may go in the main part of a plan with this context's focus. */
function mainFitsFocus(ctx: Pick<Context, 'focus' | 'focusFallback'>, c: Candidate): boolean {
  return ctx.focus === 'full' || ctx.focusFallback || focusFit(c.exercise, ctx.focus) > 0
}

/** What a plan's random draws are seeded by: the day, session type, generation and focus. */
function seedText(input: PlanInput): string {
  const focus = effectiveFocus(input)
  // The focus joins the seed only when there is one, so Full body plans are unchanged.
  return `${input.today}|${input.routine}|${input.generation}${focus === 'full' ? '' : `|${focus}`}`
}

/** The eligible candidates (with their seeded jitter) and what scoring needs. */
function context(input: PlanInput): Context {
  const routine = ROUTINES[input.routine]
  const focus = effectiveFocus(input)
  const rng = seededRandom(hashSeed(seedText(input)))
  const pool: Candidate[] = []
  const placed = { ...input, position: effectivePosition(input) }
  for (const e of input.library) {
    const key = eligible(e, placed, routine)
    const jitter = rng() * 1.2 // drawn for every exercise, so the sequence is stable
    if (!key) continue
    pool.push({
      exercise: e,
      versionKey: key,
      version: e[key]!,
      jitter,
      prefs: pickedParts(e, input.profile.phasePrefs),
    })
  }
  const byId = new Map(input.library.map((e) => [e.id, e]))
  const fitting = pool.filter(
    (c) => fitsPhase(c, 'main', routine, true) && focusFit(c.exercise, focus) > 0,
  )
  return {
    routine,
    pool,
    usable: pool.filter((c) => PHASES.some((p) => fitsPhase(c, p, routine))),
    byId,
    focus,
    focusFallback: focus !== 'full' && fitting.length < FOCUS_MIN,
    recentAreas: new Set<BodyArea>(
      input.history.recent.flatMap((id) => byId.get(id)?.worksAreas ?? []),
    ),
  }
}

export function makePlan(input: PlanInput): PlanResult {
  const ctx = context(input)
  const { routine, pool, usable, byId, recentAreas } = ctx
  const mainOk = pool.some((c) => fitsPhase(c, 'main', routine, true))
  if (usable.length < MIN_CANDIDATES || !mainOk) {
    return { kind: 'insufficient', routine: input.routine, suggestion: suggestRoutine(input) }
  }

  const target = input.minutes * 60
  const tolerance = input.minutes <= 10 ? 60 : 120

  const picked: (PlanItem & { score: number })[] = []
  const used = new Usage()
  const st: PickState = {
    phase: 'warmup',
    newCount: 0,
    mainCount: 0,
    mainStrengthCount: 0,
    mainTechniques: [],
    firstOfPhase: true,
  }

  const known = (id: string) => input.history.done.includes(id) || input.marks[id] === 'favourite'
  const bestFor = (phase: Phase, relaxed: boolean) => {
    let best: { c: Candidate; s: Scored } | null = null
    for (const c of usable) {
      if (!used.canUse(c, phase) || !fitsPhase(c, phase, routine, relaxed)) continue
      if (phase === 'main' && !mainFitsFocus(ctx, c)) continue
      const s = score(c, input, routine, st, recentAreas)
      if (!best || s.score > best.s.score) best = { c, s }
    }
    return best
  }
  /** Picks the best candidate for a phase; `borrow` allows exercises listed for other phases. */
  const pickOne = (phase: Phase, borrow = false): boolean => {
    st.phase = phase
    const best = bestFor(phase, false) ?? (borrow ? bestFor(phase, true) : null)
    if (!best) return false
    const { c, s } = best
    used.add(c.exercise.id, phase)
    picked.push({
      exerciseId: c.exercise.id,
      version: c.versionKey,
      dose: c.version.dose,
      phase,
      reason: s.reason,
      seconds: estimateSeconds(c.version),
      score: s.score,
    })
    if (!known(c.exercise.id)) st.newCount++
    if (phase === 'main') {
      st.mainCount++
      st.mainTechniques.push(c.exercise.technique)
      if (c.exercise.technique === 'strength' || c.exercise.tags.includes('balance'))
        st.mainStrengthCount++
    }
    st.firstOfPhase = false
    return true
  }

  const spentIn = (phase: Phase) =>
    picked.filter((p) => p.phase === phase).reduce((sum, p) => sum + p.seconds, 0)
  // The routine's pace caps how many exercises each part gets (fewer, longer ones for calmer
  // routines); doses are then scaled up within their ranges to fill the time.
  const maxItems = Math.max(3, Math.ceil(target / routine.pace))
  const capFor = (phase: Phase) => Math.max(1, Math.round(maxItems * routine.shares[phase]))
  const countIn = (phase: Phase) => picked.filter((p) => p.phase === phase).length
  const fill = (phase: Phase, borrow: boolean) => {
    st.firstOfPhase = picked.every((p) => p.phase !== phase)
    while (
      spentIn(phase) < target * routine.shares[phase] * 0.85 &&
      countIn(phase) < capFor(phase)
    ) {
      if (!pickOne(phase, borrow)) break
    }
  }

  // Order matters with a small library: reserve one main exercise of its own first, then the
  // cool-down and warm-up (each borrowing only for its first pick), then fill the main part,
  // borrowing what's left. Items are put back in phase order afterwards.
  pickOne('main', false)
  for (const phase of ['cooldown', 'warmup'] as const) {
    st.firstOfPhase = true
    if (pickOne(phase, true)) fill(phase, false)
  }
  fill('main', true)
  if (!picked.some((p) => p.phase === 'main')) {
    // Nothing left for main: move the weakest item from the fuller of warm-up / cool-down.
    const donors = picked.filter((p) => picked.filter((q) => q.phase === p.phase).length > 1)
    const fitting = donors.filter((p) => {
      const e = byId.get(p.exerciseId)
      return (
        e !== undefined && (ctx.focus === 'full' || ctx.focusFallback || focusFit(e, ctx.focus) > 0)
      )
    })
    const from = fitting.length > 0 ? fitting : donors
    if (from.length > 0) from.reduce((a, b) => (b.score < a.score ? b : a)).phase = 'main'
  }
  picked.sort((a, b) => PHASES.indexOf(a.phase) - PHASES.indexOf(b.phase))

  // Fit the time: scale doses within their ranges, then drop or add main items.
  const versionOf = (p: PlanItem) => byId.get(p.exerciseId)![p.version]!
  const total = () => picked.reduce((sum, p) => sum + p.seconds, 0)
  // Always scale from the base doses, so repeated rescales don't drift.
  const rescale = () => {
    const base = picked.reduce((sum, p) => sum + estimateSeconds(versionOf(p)), 0)
    if (base === 0) return
    const factor = target / base
    for (const p of picked) {
      const v = versionOf(p)
      p.dose = scaleDose(v.dose, factor, p.phase === 'main')
      p.seconds = secondsFor(v, p.dose)
    }
  }
  const trim = () => {
    for (let guard = 0; guard < 20 && total() > target + tolerance; guard++) {
      const mains = picked.filter((p) => p.phase === 'main')
      // Drop the weakest main item; else from any phase that has more than one item.
      const pool =
        mains.length > 1
          ? mains
          : picked.filter((p) => picked.filter((q) => q.phase === p.phase).length > 1)
      if (pool.length === 0) break
      const weakest = pool.reduce((a, b) => (b.score < a.score ? b : a))
      picked.splice(picked.indexOf(weakest), 1)
      used.remove(weakest.exerciseId, weakest.phase)
      rescale()
    }
  }
  rescale()
  trim()
  for (let guard = 0; guard < 20 && total() < target - tolerance; guard++) {
    // Short of time: add to the main part first, then the cool-down, then the warm-up
    // (e.g. Cardio, once every cardio move is in the main part).
    if (!pickOne('main', true) && !pickOne('cooldown', true) && !pickOne('warmup', true)) break
    const added = picked[picked.length - 1]
    // Back into phase order (stable, so the new item goes at the end of its part).
    picked.sort((a, b) => PHASES.indexOf(a.phase) - PHASES.indexOf(b.phase))
    rescale()
    if (total() > target + tolerance) {
      // That addition overshot and doses can't shrink further: take it back and stop.
      picked.splice(picked.indexOf(added), 1)
      used.remove(added.exerciseId, added.phase)
      rescale()
      break
    }
  }
  trim()

  // The order has its own seed, so it doesn't change which exercises are picked (022).
  const ordered = arrange(picked, byId, {
    routine: input.routine,
    seed: hashSeed(`${seedText(input)}|order`),
  })
  const items: PlanItem[] = ordered.map(({ score: _score, ...rest }) => rest)
  const totalSeconds = items.reduce((sum, p) => sum + p.seconds, 0)
  return {
    kind: 'plan',
    items,
    totalSeconds,
    shortOfTime: totalSeconds < target - tolerance,
    notes: [
      ...coverNotes(input.routine, input.covered),
      ...(ctx.focusFallback ? [focusNote(ctx.focus)] : []),
    ],
  }
}

// ---------- Changing a kept plan (spec 006 R3) ----------

interface Alternative {
  c: Candidate
  s: Scored
  /** Where it goes in the plan, once the old item is taken out. */
  at: number
}

/**
 * The best candidate for slot `index`, other than the plan's other items and `exclude`. Exercises
 * meant for the part come before borrowed ones, and among each, those of the same block. One that
 * would break a part that is in order goes elsewhere in it, or is left out (022).
 */
function bestAlternative(
  input: PlanInput,
  ctx: Context,
  items: readonly KeptItem[],
  index: number,
  exclude: readonly string[],
): Alternative | null {
  const item = items[index]
  const used = new Usage()
  items.forEach((it, i) => i !== index && used.add(it.exerciseId, it.phase))
  const known = (id: string) => input.history.done.includes(id) || input.marks[id] === 'favourite'
  const others = items.filter((_, i) => i !== index)
  const mains = others.filter((it) => it.phase === 'main')
  const st: PickState = {
    phase: item.phase,
    newCount: others.filter((it) => !known(it.exerciseId)).length,
    mainCount: mains.length,
    mainStrengthCount: mains.filter((it) => {
      const e = ctx.byId.get(it.exerciseId)
      return e && (e.technique === 'strength' || e.tags.includes('balance'))
    }).length,
    mainTechniques: mains.flatMap((it) => ctx.byId.get(it.exerciseId)?.technique ?? []),
    firstOfPhase: false,
  }
  // Unknown when the old exercise has left the library.
  const old = ctx.byId.get(item.exerciseId)
  const oldBlock = old?.[item.version] && blockOf(old, old[item.version]!)
  const ordered = followsOrder(item.phase, items, ctx.byId)
  const part = items.filter((it) => it.phase === item.phase)
  const from = part.indexOf(item)
  const rest = part.filter((it) => it !== item)
  let best: (Alternative & { tier: number }) | null = null
  for (const c of ctx.usable) {
    if (exclude.includes(c.exercise.id)) continue
    if (!used.canUse(c, item.phase) || !fitsPhase(c, item.phase, ctx.routine, true)) continue
    if (item.phase === 'main' && !mainFitsFocus(ctx, c)) continue
    const s = score(c, input, ctx.routine, st, ctx.recentAreas)
    const tier =
      (fitsPhase(c, item.phase, ctx.routine) ? 0 : 2) +
      (blockOf(c.exercise, c.version) === oldBlock ? 0 : 1)
    const better =
      !best ||
      tier < best.tier ||
      (tier === best.tier &&
        (s.score > best.s.score ||
          (s.score === best.s.score && c.exercise.id < best.c.exercise.id)))
    if (!better) continue
    const next = { ...item, exerciseId: c.exercise.id, version: c.versionKey }
    const at = ordered ? positionFor(item.phase, rest, next, from, ctx.byId) : from
    if (at === null) continue
    best = { c, s, tier, at: index - from + at }
  }
  return best
}

/** The plan with the item at `index` replaced by `next`, which goes to position `at`. */
function put(items: readonly KeptItem[], index: number, next: KeptItem, at: number): KeptItem[] {
  const out = items.filter((_, i) => i !== index)
  out.splice(at, 0, next)
  return out
}

/** The candidate as a plan item filling the same time as `slot`. */
function fillSlot(slot: KeptItem, { c, s }: { c: Candidate; s: Scored }, passed: string[]) {
  const dose = scaleDose(
    c.version.dose,
    slot.seconds / Math.max(1, estimateSeconds(c.version)),
    slot.phase === 'main',
  )
  return {
    exerciseId: c.exercise.id,
    version: c.versionKey,
    dose,
    phase: slot.phase,
    reason: s.reason,
    seconds: secondsFor(c.version, dose),
    passed,
  }
}

/**
 * Swaps slot `index` for the best alternative that hasn't been in that slot yet. Once every
 * alternative has been passed, the cycle starts again. Other items are unchanged and keep their
 * order.
 */
export function swapItem(input: PlanInput, items: readonly KeptItem[], index: number): KeptItem[] {
  const item = items[index]
  if (!item) return [...items]
  const ctx = context(input)
  let passed = [...new Set([...item.passed, item.exerciseId])]
  let best = bestAlternative(input, ctx, items, index, passed)
  if (!best) {
    passed = [item.exerciseId]
    best = bestAlternative(input, ctx, items, index, passed)
  }
  if (!best) return [...items]
  return put(items, index, fillSlot(item, best, passed), best.at)
}

export type Unfit = 'notForMe' | 'profile' | 'removed'

/** Why a kept item can't be used any more, or null if it still can. */
export function unfit(
  input: Pick<PlanInput, 'profile' | 'marks'>,
  byId: ReadonlyMap<string, Exercise>,
  item: { exerciseId: string; version: VersionKey },
): Unfit | null {
  const e = byId.get(item.exerciseId)
  const v = e?.[item.version]
  if (!e || !v) return 'removed'
  if (input.marks[e.id] === 'notForMe') return 'notForMe'
  const { profile } = input
  if (profile.techniques[e.technique] === 'none') return 'profile'
  if (e.loadsAreas.some((a) => profile.avoidAreas.includes(a))) return 'profile'
  const have = new Set<string>(['none', ...profile.equipment])
  if (!equipmentOf(e, v).every((q) => have.has(q))) return 'profile'
  return null
}

export const UNFIT_TEXT: Record<Unfit, string> = {
  notForMe: 'is now Not for me',
  profile: 'no longer fits your profile',
  removed: 'is no longer in the library',
}

/**
 * Replaces the items of a kept plan that can no longer be used (spec 006 FR-005), each with the
 * best alternative for its part, or removes them when nothing fits. Everything else is unchanged.
 * Returns no items when nothing in the plan can be kept.
 */
export function repairPlan(
  input: PlanInput,
  items: readonly KeptItem[],
): { items: KeptItem[]; notes: string[] } {
  const ctx = context(input)
  const name = (id: string) => ctx.byId.get(id)?.name ?? 'An exercise'
  let out = [...items]
  const notes: string[] = []
  // By identity, not index: a replacement can move to keep the order (022).
  for (const old of items) {
    const why = unfit(input, ctx.byId, old)
    if (!why) continue
    const i = out.indexOf(old)
    const best = bestAlternative(input, ctx, out, i, [old.exerciseId])
    if (best) {
      out = put(out, i, fillSlot(old, best, []), best.at)
      notes.push(
        `${name(old.exerciseId)} ${UNFIT_TEXT[why]}, so it was swapped for ${best.c.exercise.name}.`,
      )
    } else {
      const ordered = followsOrder('main', out, ctx.byId)
      out = out.filter((it) => it !== old)
      if (ordered && !followsOrder('main', out, ctx.byId)) out = rearrangeMain(out, ctx.byId)
      notes.push(`${name(old.exerciseId)} ${UNFIT_TEXT[why]}; nothing else fits there.`)
    }
  }
  return { items: out, notes }
}

/** The routine with the most usable exercises, other than the requested one. */
function suggestRoutine(requested: PlanInput): RoutineId | null {
  const input = { ...requested, position: effectivePosition(requested) }
  let best: RoutineId | null = null
  let bestCount = MIN_CANDIDATES - 1
  for (const id of ROUTINE_ORDER) {
    if (id === input.routine) continue
    const r = ROUTINES[id]
    const count = input.library.filter((e) => {
      const key = eligible(e, input, r)
      if (!key) return false
      const c: Candidate = { exercise: e, versionKey: key, version: e[key]!, jitter: 0 }
      return PHASES.some((p) => fitsPhase(c, p, r))
    }).length
    const hasMain = input.library.some((e) => {
      const key = eligible(e, input, r)
      return (
        key !== null &&
        fitsPhase({ exercise: e, versionKey: key, version: e[key]!, jitter: 0 }, 'main', r, true)
      )
    })
    if (count > bestCount && hasMain) {
      best = id
      bestCount = count
    }
  }
  return best
}
