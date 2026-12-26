import { describe, expect, it } from 'vitest'
import { href, parseRoute, updateTrail, type Route } from './router'

describe('in-app trail', () => {
  it('pushes new screens and pops on back', () => {
    let t = ['#/today']
    t = updateTrail(t, '#/plan?r=calm')
    t = updateTrail(t, '#/library/cat-cow')
    expect(t).toEqual(['#/today', '#/plan?r=calm', '#/library/cat-cow'])
    t = updateTrail(t, '#/plan?r=calm') // browser back
    expect(t).toEqual(['#/today', '#/plan?r=calm'])
    t = updateTrail(t, '#/plan?r=calm') // same hash again
    expect(t).toEqual(['#/today', '#/plan?r=calm'])
  })
})

describe('router', () => {
  it('defaults to today', () => {
    expect(parseRoute('')).toEqual({ name: 'today' })
    expect(parseRoute('#/nonsense')).toEqual({ name: 'today' })
  })

  it('parses library and exercise routes', () => {
    expect(parseRoute('#/library')).toEqual({ name: 'library' })
    expect(parseRoute('#/library/dead-bug')).toEqual({ name: 'exercise', id: 'dead-bug' })
  })

  it('parses the player with routine and version', () => {
    expect(parseRoute('#/player?routine=single%3Adead-bug&v=easier')).toEqual({
      name: 'player',
      routine: 'single:dead-bug',
      version: 'easier',
    })
    expect(parseRoute('#/player')).toEqual({
      name: 'player',
      routine: 'sample',
      version: undefined,
    })
  })

  it('parses plan params, clamping bad values and ignoring old shuffle/swap params', () => {
    expect(parseRoute('#/plan?r=desk&m=5&s=2&w=1.2,3.1')).toEqual({
      name: 'plan',
      plan: { routine: 'desk', minutes: 5 },
    })
    expect(parseRoute('#/plan?r=nope&m=999')).toEqual({
      name: 'plan',
      plan: { routine: 'calm', minutes: 90 },
    })
  })

  it('parses and writes a plan focus, never writing Full body (013)', () => {
    expect(parseRoute('#/plan?r=strength&m=20&f=core')).toEqual({
      name: 'plan',
      plan: { routine: 'strength', minutes: 20, focus: 'core' },
    })
    for (const f of ['full', 'hips', '']) {
      expect(parseRoute(`#/plan?r=strength&m=20&f=${f}`)).toEqual({
        name: 'plan',
        plan: { routine: 'strength', minutes: 20 },
      })
    }
    const plan = { routine: 'strength' as const, minutes: 20, focus: 'legs' as const }
    expect(href({ name: 'plan', plan })).toBe('#/plan?r=strength&m=20&f=legs')
    expect(href({ name: 'plan', plan: { ...plan, focus: 'full' } })).toBe('#/plan?r=strength&m=20')
    expect(href({ name: 'player', routine: 'plan', plan })).toContain('f=legs')
    expect(parseRoute(href({ name: 'player', routine: 'plan', plan }))).toMatchObject({ plan })
  })

  it('parses and writes a plan position, never writing Any (019)', () => {
    for (const focus of [undefined, 'core' as const]) {
      const plan = {
        routine: 'strength' as const,
        minutes: 20,
        ...(focus ? { focus } : {}),
        position: 'standing' as const,
      }
      expect(href({ name: 'plan', plan })).toContain('p=standing')
      expect(parseRoute(href({ name: 'plan', plan }))).toEqual({ name: 'plan', plan })
      expect(parseRoute(href({ name: 'player', routine: 'plan', plan }))).toMatchObject({ plan })
    }
    for (const p of ['any', 'kneeling', '']) {
      expect(parseRoute(`#/plan?r=strength&m=20&p=${p}`)).toEqual({
        name: 'plan',
        plan: { routine: 'strength', minutes: 20 },
      })
    }
    expect(href({ name: 'plan', plan: { routine: 'calm', minutes: 15, position: 'any' } })).toBe(
      '#/plan?r=calm&m=15',
    )
  })

  it('parses the starter sets route (013)', () => {
    expect(parseRoute('#/starters')).toEqual({ name: 'starters' })
    expect(href({ name: 'starters' })).toBe('#/starters')
  })

  it('parses sets and the library add mode', () => {
    expect(parseRoute('#/set/abc')).toEqual({ name: 'set', id: 'abc' })
    expect(parseRoute('#/library?addTo=abc&phase=cooldown')).toEqual({
      name: 'library',
      addTo: 'abc',
      phase: 'cooldown',
    })
    expect(parseRoute('#/library?addTo=abc&phase=nope')).toMatchObject({ phase: 'main' })
  })

  it('parses setup steps', () => {
    expect(parseRoute('#/setup/3')).toEqual({ name: 'setup', step: 3 })
    expect(parseRoute('#/setup/9')).toEqual({ name: 'setup', step: 6 })
  })

  it('parses schedule routes', () => {
    expect(parseRoute('#/schedule')).toEqual({ name: 'schedule' })
    expect(parseRoute('#/schedule/new/home')).toEqual({ name: 'scheduleItem', kind: 'home' })
    expect(parseRoute('#/schedule/new/party')).toEqual({ name: 'schedule' })
    expect(parseRoute('#/schedule/abc')).toEqual({ name: 'scheduleItem', id: 'abc' })
  })

  it('round-trips through href', () => {
    const routes: Route[] = [
      { name: 'today' },
      { name: 'library' },
      { name: 'exercise', id: 'bird-dog' },
      { name: 'player', routine: 'single:bird-dog', version: 'harder' },
      { name: 'profile' },
      { name: 'songs' },
      { name: 'review' },
      { name: 'setup', step: 2 },
      { name: 'set', id: 'abc' },
      { name: 'library', addTo: 'abc', phase: 'warmup' },
      { name: 'plan', plan: { routine: 'strength', minutes: 20 } },
      { name: 'player', routine: 'plan', plan: { routine: 'calm', minutes: 15 } },
      { name: 'schedule' },
      { name: 'scheduleItem', kind: 'class' },
      { name: 'scheduleItem', kind: 'home' },
      { name: 'scheduleItem', id: 'item 1' },
    ]
    for (const r of routes) {
      const parsed = parseRoute(href(r))
      expect(parsed).toEqual(r.name === 'player' ? { ...r } : r)
    }
  })
})
