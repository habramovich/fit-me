// Minimal hash routing (research R8): #/today, #/library, #/library/<id>, #/plan?…, #/player?…
import { useEffect, useState } from 'react'
import { isFocus, type Focus } from '../exercises/focus'
import { isPositionChoice, type PositionChoice } from '../exercises/position'
import type { Phase } from '../exercises/types'
import type { RoutineId } from '../profile/types'

/** A plan is identified by routine and length; its content is kept (spec 006). */
export interface PlanParams {
  routine: RoutineId
  minutes: number
  /** A body focus (013); absent means Full body. */
  focus?: Focus
  /** A position for the whole session (019); absent means any. */
  position?: PositionChoice
}

export type Route =
  | { name: 'today' }
  | { name: 'library'; addTo?: string; phase?: Phase }
  | { name: 'set'; id: string }
  | { name: 'exercise'; id: string }
  | { name: 'plan'; plan: PlanParams }
  | { name: 'player'; routine: string; version?: string; plan?: PlanParams }
  | { name: 'setup'; step: number }
  | { name: 'starters' }
  | { name: 'schedule' }
  | { name: 'scheduleItem'; id?: string; kind?: 'class' | 'home' }
  | { name: 'progress' }
  | { name: 'profile' }
  | { name: 'songs' }
  | { name: 'review' }

const PHASES: Phase[] = ['warmup', 'main', 'cooldown']
const ROUTINE_IDS: RoutineId[] = ['calm', 'desk', 'strength', 'weekend', 'cardio']

// Links from before 006 may still carry `s` (shuffle) and `w` (swaps); they are ignored.
function parsePlan(params: URLSearchParams): PlanParams {
  const r = params.get('r') as RoutineId | null
  const f = params.get('f')
  const at = params.get('p')
  return {
    routine: r && ROUTINE_IDS.includes(r) ? r : 'calm',
    minutes: Math.min(90, Math.max(5, Number(params.get('m')) || 15)),
    // Full body is the absence of a focus, so it is never written to links.
    ...(isFocus(f) && f !== 'full' ? { focus: f } : {}),
    ...(isPositionChoice(at) && at !== 'any' ? { position: at } : {}),
  }
}

function planQuery(p: PlanParams): URLSearchParams {
  const q = new URLSearchParams({ r: p.routine, m: String(p.minutes) })
  if (p.focus && p.focus !== 'full') q.set('f', p.focus)
  if (p.position && p.position !== 'any') q.set('p', p.position)
  return q
}

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '')
  const [path, query = ''] = raw.split('?')
  const parts = path.split('/').filter(Boolean)
  const params = new URLSearchParams(query)
  switch (parts[0]) {
    case 'library':
      if (parts[1]) return { name: 'exercise', id: decodeURIComponent(parts[1]) }
      return params.get('addTo')
        ? {
            name: 'library',
            addTo: params.get('addTo')!,
            phase: PHASES.includes(params.get('phase') as Phase)
              ? (params.get('phase') as Phase)
              : 'main',
          }
        : { name: 'library' }
    case 'set':
      return parts[1] ? { name: 'set', id: decodeURIComponent(parts[1]) } : { name: 'today' }
    case 'plan':
      return { name: 'plan', plan: parsePlan(params) }
    case 'player': {
      const routine = params.get('routine') ?? 'sample'
      return {
        name: 'player',
        routine,
        version: params.get('v') ?? undefined,
        plan: routine === 'plan' ? parsePlan(params) : undefined,
      }
    }
    case 'setup':
      return { name: 'setup', step: Math.min(6, Math.max(1, Number(parts[1]) || 1)) }
    case 'schedule':
      if (parts[1] === 'new') {
        return parts[2] === 'class' || parts[2] === 'home'
          ? { name: 'scheduleItem', kind: parts[2] }
          : { name: 'schedule' }
      }
      if (parts[1]) return { name: 'scheduleItem', id: decodeURIComponent(parts[1]) }
      return { name: 'schedule' }
    case 'starters':
    case 'progress':
    case 'profile':
    case 'songs':
    case 'review':
      return { name: parts[0] }
    default:
      return { name: 'today' }
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'exercise':
      return `#/library/${encodeURIComponent(route.id)}`
    case 'library':
      return route.addTo
        ? `#/library?${new URLSearchParams({ addTo: route.addTo, phase: route.phase ?? 'main' })}`
        : '#/library'
    case 'set':
      return `#/set/${encodeURIComponent(route.id)}`
    case 'plan':
      return `#/plan?${planQuery(route.plan).toString()}`
    case 'player': {
      const p = route.plan ? planQuery(route.plan) : new URLSearchParams()
      p.set('routine', route.routine)
      if (route.version) p.set('v', route.version)
      return `#/player?${p.toString()}`
    }
    case 'setup':
      return `#/setup/${route.step}`
    case 'scheduleItem':
      return route.id
        ? `#/schedule/${encodeURIComponent(route.id)}`
        : `#/schedule/new/${route.kind ?? 'class'}`
    default:
      return `#/${route.name}`
  }
}

export function navigate(route: Route): void {
  window.location.hash = href(route)
}

// In-app history, so Back can return to the previous screen (spec 004 FR-010).
// A hash change to the entry before the top is a "back"; anything else is a new screen.
export function updateTrail(trail: string[], hash: string): string[] {
  if (trail.length >= 2 && trail[trail.length - 2] === hash) return trail.slice(0, -1)
  if (trail[trail.length - 1] === hash) return trail
  return [...trail, hash].slice(-50)
}
let trail: string[] = typeof window === 'undefined' ? [] : [window.location.hash]

/** Back to the previous in-app screen, or to `fallback` when the app was opened here. */
export function goBack(fallback: Route): void {
  if (trail.length >= 2) window.history.back()
  else navigate(fallback)
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  useEffect(() => {
    const update = () => {
      trail = updateTrail(trail, window.location.hash)
      setRoute(parseRoute(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}
