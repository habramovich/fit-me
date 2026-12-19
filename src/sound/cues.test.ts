import { describe, expect, it } from 'vitest'
import type { Dose } from '../exercises/types'
import {
  COUNTDOWN_SECONDS,
  SWITCH_SIDE_SECONDS,
  initPlayer,
  playerReducer,
  type PlayerEvent,
  type PlayerState,
} from '../player/machine'
import { cueFor, type Cue } from './cues'

const time = (seconds: number, perSide = false): Dose => ({
  kind: 'time',
  seconds,
  range: [5, 300],
  perSide,
})
const reps = (r: number, sets: number): Dose => ({
  kind: 'reps',
  reps: r,
  range: [1, 50],
  sets,
  perSide: false,
})

function play(doses: Dose[], events: PlayerEvent[]): (Cue | null)[] {
  let s: PlayerState = initPlayer(
    doses.map((dose, i) => ({ exerciseId: `e${i}`, version: 'standard', dose })),
  )
  return events.map((e) => {
    const next = playerReducer(s, e)
    const cue = cueFor(s, next)
    s = next
    return cue
  })
}

const tickEvent: PlayerEvent = { type: 'tick' }
const ticks = (n: number): PlayerEvent[] => Array.from({ length: n }, () => ({ type: 'tick' }))
const ready: PlayerEvent = { type: 'start' }
/** Start, then the 3-2-1 running out, before a timed exercise's clock (014). */
const begun: PlayerEvent[] = [ready, ...ticks(COUNTDOWN_SECONDS)]

describe('cueFor', () => {
  it('counts in with ticks after Start, then starts the clock', () => {
    expect(play([time(5)], [ready, ...ticks(COUNTDOWN_SECONDS)])).toEqual([
      'tick',
      'tick',
      'tick',
      'start',
    ])
  })

  it('a rep exercise has no Start: it plays start as soon as it appears (015)', () => {
    expect(
      play([reps(5, 1), reps(5, 1)], [{ type: 'done' }, { type: 'rate', rating: 'right' }]),
    ).toEqual([null, 'start'])
    expect(play([reps(5, 1), reps(5, 1)], [{ type: 'skip' }, { type: 'back' }])).toEqual([
      'start',
      'start',
    ])
  })

  it('ticks the last 3 seconds of a hold, then chimes', () => {
    expect(play([time(5), reps(5, 1)], [...begun, ...ticks(5)]).slice(4)).toEqual([
      null,
      'tick',
      'tick',
      'tick',
      'chime',
    ])
  })

  it('plays switch, then start for the second side', () => {
    const cues = play([time(4, true)], [...begun, ...ticks(4), ...ticks(SWITCH_SIDE_SECONDS)])
    expect(cues.slice(4, 8)).toEqual(['tick', 'tick', 'tick', 'switch'])
    expect(cues.slice(8)).toEqual([null, null, null, null, 'start'])
  })

  it('is quiet when a timed exercise appears on its ready view, and when going back to one', () => {
    expect(play([time(5), time(5)], [{ type: 'skip' }, { type: 'back' }])).toEqual([null, null])
    expect(
      play(
        [time(5), time(5)],
        [...begun, { type: 'finishEarly' }, { type: 'rate', rating: 'right' }],
      ).slice(4),
    ).toEqual([null, null])
  })

  it('chimes when a hold ends on its own, straight into the next ready view or the end', () => {
    expect(play([time(2), reps(5, 1)], [...begun, ...ticks(2)]).slice(4)).toEqual(['tick', 'chime'])
    expect(
      play([time(2)], [...begun, ...ticks(2), { type: 'rate', rating: 'easy' }]).slice(4),
    ).toEqual(['tick', 'chime', null])
  })

  it('chimes when a known hold runs out straight into the next ready view or the end', () => {
    const run = (doses: Dose[]) => {
      let s = initPlayer(
        doses.map((dose, i) => ({ exerciseId: `e${i}`, version: 'standard' as const, dose })),
        ['e0', 'e1'],
      )
      for (const e of [ready, ...ticks(COUNTDOWN_SECONDS), tickEvent]) s = playerReducer(s, e)
      const next = playerReducer(s, tickEvent)
      return { next, cue: cueFor(s, next) }
    }
    const toReady = run([time(2), time(5)])
    expect(toReady.next).toMatchObject({ phase: 'ready', index: 1 })
    expect(toReady.cue).toBe('chime')
    // Straight into a rep exercise, which starts at once (015): the chime still marks the end.
    const toReps = run([time(2), reps(5, 1)])
    expect(toReps.next).toMatchObject({ phase: 'doing', index: 1 })
    expect(toReps.cue).toBe('chime')
    const toEnd = run([time(2)])
    expect(toEnd.next.phase).toBe('finished')
    expect(toEnd.cue).toBe('chime')
  })

  it('stays quiet while paused and while the rating shows', () => {
    expect(play([time(5)], [...begun, { type: 'pause' }, ...ticks(5)]).slice(4)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
    ])
    expect(play([reps(5, 2)], [{ type: 'done' }])).toEqual([null])
    expect(play([reps(5, 1)], [{ type: 'done' }, { type: 'rate', rating: 'easy' }])).toEqual([
      null,
      null,
    ])
  })

  it('does not chime when the person finishes early or skips', () => {
    expect(play([time(30)], [...begun, { type: 'finishEarly' }]).slice(4)).toEqual([null])
    // Skipping into a rep exercise starts it (015), with no chime for the skipped hold.
    expect(play([time(30), reps(5, 1)], [...begun, { type: 'skip' }]).slice(4)).toEqual(['start'])
    expect(play([time(30), time(5)], [...begun, { type: 'skip' }]).slice(4)).toEqual([null])
  })

  it('does not chime when finishing early with one second left', () => {
    expect(
      play([time(2), reps(5, 1)], [...begun, tickEvent, { type: 'finishEarly' }]).slice(4),
    ).toEqual(['tick', null])
  })

  it('plays nothing when a timed exercise’s ready view appears (014)', () => {
    expect(
      play([reps(5, 1), time(30)], [{ type: 'done' }, { type: 'rate', rating: 'right' }]),
    ).toEqual([null, null])
    expect(play([reps(5, 1), time(30)], [{ type: 'skip' }, ready])).toEqual([null, 'tick'])
  })
})
