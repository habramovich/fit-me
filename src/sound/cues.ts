// Sound cues (009, research R6). Pure: which cue, if any, a player state change should play.
import type { PlayerState } from '../player/machine'

export type Cue = 'tick' | 'chime' | 'switch' | 'start'

export function cueFor(prev: PlayerState, next: PlayerState): Cue | null {
  if (next.paused || prev === next) return null
  // A timed clock that ran out on its own chimes, whatever comes next: the rating, the next
  // exercise's ready view, or the end of the session (014). Finishing early is the person's tap.
  const prevItem = prev.items[prev.index]
  if (
    prev.phase === 'doing' &&
    prevItem?.dose.kind === 'time' &&
    prev.remaining === 1 &&
    // Only a clock tick moves `elapsed`: Skip or Finish early at 1 s is the person's own tap.
    next.elapsed === prev.elapsed + 1 &&
    (next.phase !== 'doing' || next.index !== prev.index) &&
    next.phase !== 'switchSide'
  )
    return 'chime'
  if (next.phase === 'finished') return null
  if (next.phase === 'switchSide' && prev.phase !== 'switchSide') return 'switch'
  // The 3-2-1 after Start (014): a tick as it begins and on each second.
  if (next.phase === 'countdown')
    return prev.phase !== 'countdown' || next.remaining < prev.remaining ? 'tick' : null
  // The exercise clock starts after the count-in or for the second side, or a rep exercise
  // begins, straight after the one before it (015).
  if (next.phase === 'doing' && (prev.phase !== 'doing' || next.index !== prev.index))
    return 'start'
  const dose = next.items[next.index]?.dose
  if (dose?.kind !== 'time' || next.index !== prev.index) return null
  if (prev.phase !== 'doing' || next.phase !== 'doing' || next.remaining >= prev.remaining)
    return null
  // Two positions (021): ticks into the switch, then the change-of-side sound at it.
  if (dose.switchAt !== undefined) {
    const toSwitch = next.remaining - (dose.seconds - dose.switchAt)
    if (toSwitch === 0) return 'switch'
    if (toSwitch >= 1 && toSwitch <= 3) return 'tick'
  }
  return next.remaining >= 1 && next.remaining <= 3 ? 'tick' : null
}
