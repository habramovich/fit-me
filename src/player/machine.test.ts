import { describe, expect, it } from 'vitest'
import type { Dose } from '../exercises/types'
import {
  COUNTDOWN_SECONDS,
  SWITCH_SIDE_SECONDS,
  asksRating,
  initPlayer,
  isFirstTime,
  playerReducer,
  positionOf,
  summary,
  type PlayItem,
  type PlayerState,
} from './machine'

const reps = (r: number, sets: number, perSide = false): Dose => ({
  kind: 'reps',
  reps: r,
  range: [1, 50],
  sets,
  perSide,
})
const time = (s: number, perSide = false): Dose => ({
  kind: 'time',
  seconds: s,
  range: [5, 300],
  perSide,
})

const items: PlayItem[] = [
  { exerciseId: 'a', version: 'standard', dose: reps(10, 2) },
  { exerciseId: 'b', version: 'standard', dose: time(3) },
  { exerciseId: 'c', version: 'easier', dose: time(2, true) },
]

const run = (s: PlayerState, ...events: Parameters<typeof playerReducer>[1][]) =>
  events.reduce(playerReducer, s)

const tick: Parameters<typeof playerReducer>[1] = { type: 'tick' }
const start: Parameters<typeof playerReducer>[1] = { type: 'start' }
const ticks = (n: number) => Array.from({ length: n }, () => tick)

/** Taps Start on the ready view and, for a timed exercise, lets the 3-2-1 run out (014). */
const begin = (s: PlayerState): PlayerState => {
  const started = run(s, start)
  return started.phase === 'countdown' ? run(started, ...ticks(COUNTDOWN_SECONDS)) : started
}

describe('player machine', () => {
  it('starts a first rep exercise at once, side 1, with no ready view (015)', () => {
    const s = initPlayer(items)
    expect(s).toMatchObject({ index: 0, side: 1, phase: 'doing', paused: false, remaining: 0 })
  })

  it('one Done finishes a rep exercise with several sets, then asks for a rating (014)', () => {
    const s = run(begin(initPlayer(items)), { type: 'done' })
    expect(s.phase).toBe('rating')
  })

  it('a per-side rep exercise ends with one Done, with no Switch sides (014)', () => {
    const perSide: PlayItem[] = [{ exerciseId: 'a', version: 'standard', dose: reps(10, 2, true) }]
    const s = run(begin(initPlayer(perSide)), { type: 'done' })
    expect(s).toMatchObject({ phase: 'rating', side: 1 })
  })

  it('records the rating and moves on to the next ready view', () => {
    const s = run(begin(initPlayer(items)), { type: 'done' }, { type: 'rate', rating: 'easy' })
    expect(s).toMatchObject({ index: 1, phase: 'ready', remaining: 0 })
    expect(s.outcomes[0]).toEqual({ outcome: 'done', rating: 'easy' })
  })

  it('counts down timed exercises and asks for a rating at zero', () => {
    let s = begin(run(initPlayer(items), { type: 'skip' }))
    expect(s).toMatchObject({ phase: 'doing', remaining: 3 })
    s = run(s, tick, tick)
    expect(s.remaining).toBe(1)
    s = run(s, tick)
    expect(s.phase).toBe('rating')
  })

  it('does not count down while paused', () => {
    let s = run(begin(run(initPlayer(items), { type: 'skip' })), { type: 'pause' }, tick)
    expect(s.remaining).toBe(3)
    s = run(s, { type: 'resume' }, tick)
    expect(s.remaining).toBe(2)
  })

  it('pauses when the app is hidden while an exercise runs', () => {
    const s = run(begin(initPlayer(items)), { type: 'hidden' })
    expect(s.paused).toBe(true)
  })

  it('finishes timed exercises early', () => {
    const s = run(begin(run(initPlayer(items), { type: 'skip' })), { type: 'finishEarly' })
    expect(s.phase).toBe('rating')
  })

  it('prompts a side switch for per-side timed exercises, then runs side 2', () => {
    let s = begin(run(initPlayer(items), { type: 'skip' }, { type: 'skip' }))
    expect(s).toMatchObject({ index: 2, side: 1, remaining: 2 })
    s = run(s, tick, tick)
    expect(s.phase).toBe('switchSide')
    s = run(s, { type: 'continueSide' })
    expect(s).toMatchObject({ phase: 'doing', side: 2, remaining: 2 })
    s = run(s, { type: 'finishEarly' })
    expect(s.phase).toBe('rating')
  })

  it('continues to side 2 by itself after the switch countdown', () => {
    let s = run(begin(run(initPlayer(items), { type: 'skip' }, { type: 'skip' })), {
      type: 'finishEarly',
    })
    expect(s.phase).toBe('switchSide')
    s = run(s, ...ticks(SWITCH_SIDE_SECONDS))
    expect(s).toMatchObject({ phase: 'doing', side: 2 })
  })

  it('records skips without a rating', () => {
    const s = run(initPlayer(items), { type: 'skip' })
    expect(s.outcomes[0]).toEqual({ outcome: 'skipped', rating: null })
  })

  it('goes back to the start of the previous exercise; no-op on the first', () => {
    expect(run(initPlayer(items), { type: 'back' }).index).toBe(0)
    let s = run(begin(run(initPlayer(items), { type: 'skip' })), tick, { type: 'back' })
    expect(s).toMatchObject({ index: 0, phase: 'doing' }) // a rep exercise: no ready view
    s = run(begin(run(initPlayer(items), { type: 'skip' }, { type: 'skip' })), { type: 'back' })
    expect(s).toMatchObject({ index: 1, phase: 'ready' }) // a timed one: its ready view
  })

  it('finishes after the last exercise and summarises', () => {
    const s = run(
      begin(initPlayer(items)),
      { type: 'done' },
      { type: 'rate', rating: 'right' },
      { type: 'skip' },
    )
    const last = run(
      begin(s),
      { type: 'finishEarly' },
      { type: 'continueSide' },
      {
        type: 'finishEarly',
      },
      { type: 'rate', rating: 'hard' },
    )
    expect(last.phase).toBe('finished')
    expect(summary(last)).toEqual({ done: 2, skipped: 1, rated: 2, total: 3, minutes: 1 })
  })

  it('records Skip next time as done without a rating (006 US3)', () => {
    const s = run(begin(initPlayer(items)), { type: 'done' }, { type: 'rate', rating: null })
    expect(s.outcomes[0]).toEqual({ outcome: 'done', rating: null })
    expect(s.index).toBe(1)
    expect(summary(s)).toMatchObject({ done: 1, rated: 0 })
  })

  it('counts active seconds only, not paused time', () => {
    const s = run(
      begin(run(initPlayer(items), { type: 'skip' })),
      tick,
      { type: 'pause' },
      tick,
      { type: 'resume' },
      tick,
    )
    // 3 seconds of count-in, then 2 active seconds; the paused tick is not counted.
    expect(s.elapsed).toBe(COUNTDOWN_SECONDS + 2)
  })

  it('ignores events that do not apply', () => {
    const s = begin(initPlayer(items))
    expect(run(s, { type: 'rate', rating: 'easy' })).toBe(s) // not in rating phase
    expect(run(s, { type: 'finishEarly' })).toBe(s) // reps exercise
    expect(run(s, { type: 'continueSide' })).toBe(s)
    expect(run(s, start)).toBe(s) // already started
    const timed = begin(run(s, { type: 'skip' }))
    expect(run(timed, { type: 'done' })).toBe(timed) // timed exercise
  })

  describe('Ready and count-in (014)', () => {
    const timedFirst: PlayItem[] = [
      { exerciseId: 'b', version: 'standard', dose: time(30) },
      { exerciseId: 'a', version: 'standard', dose: reps(10, 1) },
      { exerciseId: 'c', version: 'standard', dose: time(20, true) },
    ]

    it('opens a timed exercise on the ready view, and starts a rep exercise at once (015)', () => {
      let s = initPlayer(timedFirst)
      expect(s).toMatchObject({ phase: 'ready', index: 0 })
      s = run(s, { type: 'skip' })
      expect(s).toMatchObject({ phase: 'doing', index: 1, remaining: 0 })
      expect(run(s, start)).toBe(s)
      s = run(s, { type: 'back' })
      expect(s).toMatchObject({ phase: 'ready', index: 0 })
      s = run(s, { type: 'skip' }, { type: 'skip' })
      expect(s).toMatchObject({ phase: 'ready', index: 2 })
    })

    it('counts a running rep exercise toward session time, and pauses it', () => {
      let s = run(initPlayer(timedFirst), { type: 'skip' }, tick, tick)
      expect(s.elapsed).toBe(2)
      s = run(s, { type: 'pause' }, tick)
      expect(s).toMatchObject({ paused: true, elapsed: 2 })
    })

    it('waits on the ready view without running a clock or counting session time', () => {
      const s = initPlayer(timedFirst)
      expect(run(s, ...ticks(100))).toBe(s)
      expect(run(s, ...ticks(100)).elapsed).toBe(0)
    })

    it('ignores pause, hidden, Finish early and Done on the ready view', () => {
      const s = initPlayer(timedFirst)
      for (const type of ['pause', 'hidden', 'finishEarly', 'done', 'continueSide'] as const)
        expect(run(s, { type })).toBe(s)
    })

    it('counts 3-2-1 after Start, then the clock starts at its full time', () => {
      let s = run(initPlayer(timedFirst), start)
      expect(s).toMatchObject({ phase: 'countdown', remaining: COUNTDOWN_SECONDS })
      s = run(s, tick, tick)
      expect(s).toMatchObject({ phase: 'countdown', remaining: 1 })
      s = run(s, tick)
      expect(s).toMatchObject({ phase: 'doing', remaining: 30 })
    })

    it('ignores Finish early and Done during the count-in', () => {
      const s = run(initPlayer(timedFirst), start)
      expect(run(s, { type: 'finishEarly' })).toBe(s)
      expect(run(s, { type: 'done' })).toBe(s)
    })

    it('stops the count-in while paused or hidden', () => {
      let s = run(initPlayer(timedFirst), start, { type: 'hidden' }, tick)
      expect(s).toMatchObject({ paused: true, remaining: COUNTDOWN_SECONDS })
      s = run(s, { type: 'resume' }, tick)
      expect(s.remaining).toBe(COUNTDOWN_SECONDS - 1)
    })

    it('counts the count-in seconds toward session time', () => {
      expect(run(initPlayer(timedFirst), start, tick, tick).elapsed).toBe(2)
    })

    it('uses Switch sides, not the ready view, before the second side', () => {
      let s = begin(run(initPlayer(timedFirst), { type: 'skip' }, { type: 'skip' }))
      s = run(s, { type: 'finishEarly' })
      expect(s.phase).toBe('switchSide')
      s = run(s, { type: 'continueSide' })
      expect(s).toMatchObject({ phase: 'doing', side: 2, remaining: 20 })
    })
  })

  describe('asking how it went (014)', () => {
    const list: PlayItem[] = [
      { exerciseId: 'a', version: 'standard', dose: reps(10, 1) },
      { exerciseId: 'b', version: 'standard', dose: time(2) },
      { exerciseId: 'a', version: 'easier', dose: reps(8, 1) },
      { exerciseId: 'c', version: 'standard', dose: time(2, true) },
    ]

    it('asks after every exercise while the history is null', () => {
      expect(run(begin(initPlayer(list)), { type: 'done' }).phase).toBe('rating')
    })

    it('skips the question for an exercise done before, recording done without a rating', () => {
      const s = run(begin(initPlayer(list, ['a'])), { type: 'done' })
      expect(s).toMatchObject({ index: 1, phase: 'ready' })
      expect(s.outcomes[0]).toEqual({ outcome: 'done', rating: null })
    })

    it('skips the question when a known timed exercise runs out', () => {
      let s = run(begin(initPlayer(list, ['a', 'b'])), { type: 'done' })
      s = run(begin(s), tick, tick)
      expect(s).toMatchObject({ index: 2, phase: 'doing' }) // a rep exercise starts at once (015)
      expect(s.outcomes[1]).toEqual({ outcome: 'done', rating: null })
    })

    it('asks for an exercise never done, in any version', () => {
      const s = run(begin(initPlayer(list, ['b'])), { type: 'done' })
      expect(s.phase).toBe('rating')
    })

    it('asks only the first time an exercise appears in the session', () => {
      let s = run(begin(initPlayer(list, [])), { type: 'done' })
      expect(s.phase).toBe('rating')
      s = run(s, { type: 'rate', rating: 'right' }, { type: 'skip' })
      s = run(begin(s), { type: 'done' })
      expect(s).toMatchObject({ index: 3, phase: 'ready' })
      expect(s.outcomes[2]).toEqual({ outcome: 'done', rating: null })
    })

    it('still asks when the earlier occurrence was only skipped', () => {
      const s = run(initPlayer(list, []), { type: 'skip' }, { type: 'skip' })
      expect(run(begin(s), { type: 'done' }).phase).toBe('rating')
    })

    it('asks after every exercise when the person chose that, even for known ones (016)', () => {
      const s = run(begin(initPlayer(list, ['a', 'b'], true)), { type: 'done' })
      expect(s.phase).toBe('rating')
      expect(asksRating(begin(initPlayer(list, ['a'], false)))).toBe(false)
      const later = run(initPlayer(list, ['a']), { type: 'askAll', askAll: true })
      expect(asksRating(begin(later))).toBe(true)
    })

    it('changes behaviour when the history arrives mid-session', () => {
      let s = run(begin(initPlayer(list)), { type: 'known', ids: ['a'] }, { type: 'done' })
      expect(s).toMatchObject({ index: 1, phase: 'ready' })
      s = run(begin(s), { type: 'known', ids: null }, tick, tick)
      expect(s.phase).toBe('rating')
    })

    it('still switches sides for a known per-side timed exercise, then moves on', () => {
      let s = begin(
        run(initPlayer(list, ['c']), { type: 'skip' }, { type: 'skip' }, { type: 'skip' }),
      )
      s = run(s, { type: 'finishEarly' })
      expect(s.phase).toBe('switchSide')
      s = run(s, { type: 'continueSide' }, { type: 'finishEarly' })
      expect(s.phase).toBe('finished')
      expect(s.outcomes[3]).toEqual({ outcome: 'done', rating: null })
    })

    it('finishes the session after the last known exercise, without a question', () => {
      const one: PlayItem[] = [{ exerciseId: 'a', version: 'standard', dose: reps(10, 1) }]
      const s = run(begin(initPlayer(one, ['a'])), { type: 'done' })
      expect(s.phase).toBe('finished')
      expect(summary(s)).toMatchObject({ done: 1, rated: 0 })
    })

    it('asksRating reports the rule directly', () => {
      expect(asksRating(begin(initPlayer(list, ['a'])))).toBe(false)
      expect(asksRating(begin(initPlayer(list, ['x'])))).toBe(true)
      expect(asksRating(begin(initPlayer(list, null)))).toBe(true)
    })
  })

  it('handles an empty list', () => {
    expect(initPlayer([]).phase).toBe('finished')
  })

  describe('first time (016)', () => {
    const list: PlayItem[] = [
      { exerciseId: 'a', version: 'standard', dose: reps(10, 1) },
      { exerciseId: 'b', version: 'standard', dose: reps(10, 1) },
      { exerciseId: 'a', version: 'easier', dose: reps(8, 1) },
    ]

    it('counts every exercise as new while the history is unknown', () => {
      expect(isFirstTime(initPlayer(list))).toBe(true)
    })

    it('knows an exercise finished in an earlier session', () => {
      expect(isFirstTime(initPlayer(list, ['a']))).toBe(false)
      expect(isFirstTime(initPlayer(list, ['b']))).toBe(true)
    })

    it('knows an exercise finished earlier in this session, but not one only skipped', () => {
      let s = run(initPlayer(list, []), { type: 'done' }, { type: 'rate', rating: 'right' })
      s = run(s, { type: 'skip' })
      expect(s.index).toBe(2)
      expect(isFirstTime(s)).toBe(false)
      const skipped = run(initPlayer(list, []), { type: 'skip' }, { type: 'skip' })
      expect(isFirstTime(skipped)).toBe(true)
    })

    it('does not depend on the rating choice', () => {
      expect(isFirstTime(initPlayer(list, ['a'], true))).toBe(false)
      expect(isFirstTime(initPlayer(list, [], true))).toBe(true)
    })
  })
})

describe('two positions (021)', () => {
  const two: Dose = {
    kind: 'time',
    seconds: 75,
    switchAt: 30,
    range: [4, 8],
    perSide: true,
  }
  const open = () => initPlayer([{ exerciseId: 'a', version: 'standard', dose: two }])

  /** Ticks through one side, returning the position after each second of its clock. */
  const side = (s: PlayerState) => {
    const seen: [number, 1 | 2 | null][] = []
    while (s.phase === 'doing') {
      seen.push([s.remaining, positionOf(s)])
      s = run(s, tick)
    }
    return { s, seen }
  }
  const expected = Array.from({ length: 75 }, (_, i) => [75 - i, 75 - i > 45 ? 1 : 2])

  it('switches when the first position’s seconds are over, on each side', () => {
    let s = open()
    expect(positionOf(s)).toBe(1)
    s = run(s, start)
    expect(positionOf(s)).toBe(1)
    const first = side(run(s, ...ticks(COUNTDOWN_SECONDS)))
    expect(first.seen).toEqual(expected)
    expect(first.s.phase).toBe('switchSide')
    expect(positionOf(first.s)).toBe(2)
    const second = side(run(first.s, ...ticks(SWITCH_SIDE_SECONDS)))
    expect(second.seen).toEqual(expected)
    expect(second.s.phase).toBe('rating')
  })

  it('waits with the clock while paused or hidden', () => {
    const s = run(begin(open()), ...ticks(29))
    expect([s.remaining, positionOf(s)]).toEqual([46, 1])
    for (const type of ['pause', 'hidden'] as const) {
      const held = run(s, { type }, ...ticks(100))
      expect([held.remaining, positionOf(held)]).toEqual([46, 1])
      expect(positionOf(run(held, { type: 'resume' }, tick))).toBe(2)
    }
  })

  it('has no position for other exercises', () => {
    expect(positionOf(initPlayer(items))).toBeNull()
    expect(positionOf(begin(run(initPlayer(items), { type: 'skip' })))).toBeNull()
  })
})
