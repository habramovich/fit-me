// Pure session-player state machine. See specs/002-exercise-library-player/data-model.md.
import type { Dose, VersionKey } from '../exercises/types'

export interface PlayItem {
  exerciseId: string
  version: VersionKey
  dose: Dose
}

export type Rating = 'easy' | 'right' | 'hard'

export interface Outcome {
  outcome: 'done' | 'skipped'
  rating: Rating | null
}

/**
 * `ready`: a timed exercise is shown and waits for Start (014), nothing runs and no time counts.
 * A rep exercise has no ready view: it starts at once and ends on Done (015).
 * `countdown`: the 3-2-1 after Start, before a timed exercise's clock begins.
 */
export type PlayerPhase = 'ready' | 'countdown' | 'doing' | 'switchSide' | 'rating' | 'finished'

export interface PlayerState {
  items: PlayItem[]
  index: number
  side: 1 | 2
  /** Seconds left: a timed exercise's clock, or the 3-2-1 / side-switch countdown. */
  remaining: number
  paused: boolean
  phase: PlayerPhase
  outcomes: (Outcome | undefined)[]
  /** Active (unpaused) seconds since the start, for the summary. */
  elapsed: number
  /**
   * Exercises finished in earlier sessions, in any version (014). `null` until the history is read
   * (or if the read fails): then every exercise counts as new.
   */
  known: string[] | null
  /** The person asks for a rating after every exercise, not only new ones (014, 016). */
  askAll: boolean
}

export type PlayerEvent =
  | { type: 'tick' }
  /** A repetition exercise is finished: all its sets and sides (014). */
  | { type: 'done' }
  | { type: 'finishEarly' }
  | { type: 'continueSide' }
  /** The person is ready: leaves a timed exercise's ready view (014). */
  | { type: 'start' }
  /** `null`: done without a rating (Skip next time, spec 006 US3). */
  | { type: 'rate'; rating: Rating | null }
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'hidden' }
  /** The exercises finished before, or `null` to ask after every exercise (014). */
  | { type: 'known'; ids: string[] | null }
  | { type: 'askAll'; askAll: boolean }

export const SWITCH_SIDE_SECONDS = 5
export const COUNTDOWN_SECONDS = 3

const secondsOf = (dose: Dose) => (dose.kind === 'time' ? dose.seconds : 0)

function goTo(s: PlayerState, index: number): PlayerState {
  if (index >= s.items.length) return { ...s, phase: 'finished', paused: false }
  // A timed exercise opens on the ready view and waits for Start (014); a rep exercise starts at
  // once, as the person goes at their own pace and taps Done (015).
  const timed = s.items[index].dose.kind === 'time'
  return { ...s, index, side: 1, remaining: 0, paused: false, phase: timed ? 'ready' : 'doing' }
}

/** The 3-2-1 is over: the exercise clock starts at its full time. */
function startExercise(s: PlayerState): PlayerState {
  return { ...s, remaining: secondsOf(s.items[s.index].dose), phase: 'doing' }
}

/** Start was tapped on a timed exercise: it counts in 3-2-1. */
function leaveReady(s: PlayerState): PlayerState {
  return { ...s, phase: 'countdown', remaining: COUNTDOWN_SECONDS }
}

export function initPlayer(
  items: PlayItem[],
  known: string[] | null = null,
  askAll = false,
): PlayerState {
  const base: PlayerState = {
    items,
    index: 0,
    side: 1,
    remaining: 0,
    paused: false,
    phase: 'doing',
    outcomes: items.map(() => undefined),
    elapsed: 0,
    known,
    askAll,
  }
  return goTo(base, 0)
}

/**
 * Whether the current exercise is new to the person (014, 016): never finished before, in an
 * earlier session or earlier in this one. True while the history is unknown (`known` null).
 */
export function isFirstTime(s: PlayerState): boolean {
  if (s.known === null) return true
  const id = s.items[s.index].exerciseId
  if (s.known.includes(id)) return false
  return !s.outcomes.some(
    (o, i) => i !== s.index && o?.outcome === 'done' && s.items[i].exerciseId === id,
  )
}

/** Whether finishing the current exercise asks how it went (014): every time, or new ones only. */
export function asksRating(s: PlayerState): boolean {
  return s.askAll || isFirstTime(s)
}

/**
 * Which of its two positions a timed two-position exercise is in (021), or null for any other.
 * Worked out from the clock, so it can't disagree with it: the second position starts when the
 * first one's seconds are over, and it stays until the exercise or the side ends.
 */
export function positionOf(s: PlayerState): 1 | 2 | null {
  const dose = s.items[s.index]?.dose
  if (dose?.kind !== 'time' || dose.switchAt === undefined) return null
  if (s.phase === 'ready' || s.phase === 'countdown') return 1
  if (s.phase === 'doing') return s.remaining > dose.seconds - dose.switchAt ? 1 : 2
  return 2
}

/** The current exercise (or side) is complete: switch sides, ask for a rating, or move on. */
function complete(s: PlayerState): PlayerState {
  const dose = s.items[s.index].dose
  // Only a timed exercise has a second side to wait for; a rep exercise is one Done (014).
  if (dose.kind === 'time' && dose.perSide && s.side === 1) {
    return { ...s, phase: 'switchSide', remaining: SWITCH_SIDE_SECONDS }
  }
  if (asksRating(s)) return { ...s, phase: 'rating', remaining: 0 }
  return goTo(withOutcome(s, { outcome: 'done', rating: null }), s.index + 1)
}

function startSide2(s: PlayerState): PlayerState {
  return {
    ...s,
    side: 2,
    remaining: secondsOf(s.items[s.index].dose),
    phase: 'doing',
  }
}

function withOutcome(s: PlayerState, outcome: Outcome): PlayerState {
  const outcomes = s.outcomes.slice()
  outcomes[s.index] = outcome
  return { ...s, outcomes }
}

export function playerReducer(s: PlayerState, e: PlayerEvent): PlayerState {
  if (s.phase === 'finished') return s
  const dose = s.items[s.index].dose

  switch (e.type) {
    case 'tick': {
      // Waiting on the ready view costs no session time (014).
      if (s.paused || s.phase === 'ready') return s
      const t = { ...s, elapsed: s.elapsed + 1 }
      if (t.phase === 'countdown') {
        return t.remaining <= 1 ? startExercise(t) : { ...t, remaining: t.remaining - 1 }
      }
      if (t.phase === 'switchSide') {
        return t.remaining <= 1 ? startSide2(t) : { ...t, remaining: t.remaining - 1 }
      }
      if (t.phase !== 'doing' || dose.kind !== 'time') return t
      return t.remaining <= 1
        ? complete({ ...t, remaining: 0 })
        : { ...t, remaining: t.remaining - 1 }
    }
    case 'done':
      if (s.phase !== 'doing' || dose.kind !== 'reps') return s
      return complete(s)
    case 'finishEarly':
      if (s.phase !== 'doing' || dose.kind !== 'time') return s
      return complete(s)
    case 'continueSide':
      return s.phase === 'switchSide' ? startSide2(s) : s
    case 'start':
      return s.phase === 'ready' ? leaveReady(s) : s
    case 'rate':
      if (s.phase !== 'rating') return s
      return goTo(withOutcome(s, { outcome: 'done', rating: e.rating }), s.index + 1)
    case 'skip':
      return goTo(withOutcome(s, { outcome: 'skipped', rating: null }), s.index + 1)
    case 'back':
      return s.index === 0 ? s : goTo(s, s.index - 1)
    case 'pause':
    case 'hidden':
      return s.phase === 'doing' || s.phase === 'switchSide' || s.phase === 'countdown'
        ? { ...s, paused: true }
        : s
    case 'resume':
      return { ...s, paused: false }
    case 'known':
      return { ...s, known: e.ids }
    case 'askAll':
      return { ...s, askAll: e.askAll }
  }
}

export function summary(s: PlayerState) {
  const done = s.outcomes.filter((o) => o?.outcome === 'done').length
  const skipped = s.outcomes.filter((o) => o?.outcome === 'skipped').length
  const rated = s.outcomes.filter((o) => o?.rating).length
  return {
    done,
    skipped,
    rated,
    total: s.items.length,
    minutes: Math.max(1, Math.round(s.elapsed / 60)),
  }
}
