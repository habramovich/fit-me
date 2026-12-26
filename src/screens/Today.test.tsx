// Today with a schedule (010 US2): the card and the planned preselection.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PlansContext, type PlansValue } from '../app/plansContext'
import type { KeptPlan } from '../data/repo/plans'
import { routineForTime } from '../planner/routines'
import { DEFAULT_PROFILE } from '../profile/types'
import type { TodaySchedule } from '../schedule/useToday'
import type { ClassItem, HomeItem } from '../schedule/types'
import { plannedChoice, todayEntries } from '../schedule/week'
import { Today } from './Today'

const NOW = new Date(2026, 10, 24, 6, 0) // Tuesday, before everything

const strength: HomeItem = {
  id: 'h',
  kind: 'home',
  routine: 'strength',
  days: [2],
  start: '07:30',
  minutes: 25,
}
const pilates: ClassItem = {
  id: 'p',
  kind: 'class',
  name: 'Pilates',
  type: 'strength',
  days: [2],
  start: '18:00',
  minutes: 60,
}

const state = vi.hoisted(() => ({ value: null as TodaySchedule | null }))
vi.mock('../schedule/useToday', () => ({ useTodaySchedule: () => state.value }))

function schedule(items: (HomeItem | ClassItem)[]): TodaySchedule {
  const entries = todayEntries(items, [], [], NOW)
  return { now: NOW, entries, choice: plannedChoice(entries), loaded: true }
}

const renderToday = () => render(<Today name="Ann" profile={DEFAULT_PROFILE} />)

describe('Today with a schedule', () => {
  it('lists today’s items and preselects the planned routine and minutes', () => {
    state.value = schedule([pilates, strength])
    renderToday()
    expect(screen.getByRole('heading', { name: 'Today’s schedule' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /07:30, Strength keeper/ })).toHaveAttribute(
      'href',
      '#/plan?r=strength&m=25',
    )
    expect(screen.getByRole('link', { name: /18:00, Pilates, class/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Strength keeper/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: '25 min' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the person’s own pick', async () => {
    state.value = schedule([strength])
    const { rerender } = renderToday()
    await userEvent.click(screen.getByRole('button', { name: /Calm morning/ }))
    state.value = { ...schedule([strength]) }
    rerender(<Today name="Ann" profile={DEFAULT_PROFILE} />)
    expect(screen.getByRole('button', { name: /Calm morning/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('link', { name: /Plan my 15-minute calm morning/ })).toBeInTheDocument()
  })

  it('shows no card and the time-of-day default when nothing is scheduled', () => {
    state.value = schedule([])
    renderToday()
    expect(screen.queryByRole('heading', { name: 'Today’s schedule' })).toBeNull()
    // 06:00 on a weekday is a Calm morning by time of day.
    expect(routineForTime(NOW)).toBe('calm')
    expect(screen.getByRole('button', { name: /Calm morning/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Today: focus and starter sets (013)', () => {
  const focusGroup = () => screen.getByRole('group', { name: 'Focus' })
  const chip = (name: string) => within(focusGroup()).getByRole('button', { name })

  it('offers the eight focuses with Full body selected, hidden for Cardio', async () => {
    state.value = schedule([])
    renderToday()
    expect(within(focusGroup()).getAllByRole('button')).toHaveLength(8)
    expect(chip('Full body')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: /Cardio/ }))
    expect(screen.queryByRole('group', { name: 'Focus' })).toBeNull()
  })

  it('plans with the chosen focus, and says so on the button', async () => {
    state.value = schedule([])
    renderToday()
    expect(screen.getByRole('link', { name: /Plan my 15-minute calm morning$/ })).toHaveAttribute(
      'href',
      '#/plan?r=calm&m=15',
    )
    await userEvent.click(chip('Core'))
    expect(chip('Core')).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('link', { name: 'Plan my 15-minute calm morning for core' }),
    ).toHaveAttribute('href', '#/plan?r=calm&m=15&f=core')
    await userEvent.click(chip('Mobility & stretching'))
    expect(screen.getByRole('link', { name: /for mobility & stretching$/ })).toHaveAttribute(
      'href',
      '#/plan?r=calm&m=15&f=mobility',
    )
  })

  it('keeps the focus when the session type or the time changes, and drops it for Cardio', async () => {
    state.value = schedule([])
    renderToday()
    await userEvent.click(chip('Back'))
    await userEvent.click(screen.getByRole('button', { name: /Strength keeper/ }))
    expect(chip('Back')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: '30 min' }))
    expect(chip('Back')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: /for back$/ })).toHaveAttribute(
      'href',
      '#/plan?r=strength&m=30&f=back',
    )
    await userEvent.click(screen.getByRole('button', { name: /Cardio/ }))
    expect(
      screen.getByRole('link', { name: /Plan my .* cardio$/ }).getAttribute('href'),
    ).not.toContain('f=')
    await userEvent.click(screen.getByRole('button', { name: /Strength keeper/ }))
    expect(chip('Back')).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the focus on the planned session and keeps it in the links', () => {
    state.value = schedule([])
    const plan: KeptPlan = {
      id: 'strength-20-core',
      routine: 'strength',
      minutes: 20,
      focus: 'core',
      position: 'any',
      generation: 0,
      items: [],
      notes: [],
      shortOfTime: false,
      plannedAt: NOW,
      viewedAt: NOW,
      usedAt: null,
      sessionId: null,
    }
    const value: PlansValue = {
      uid: 'u',
      plans: [plan],
      latestUnused: plan,
      put: () => {},
      setItems: () => {},
      viewed: () => {},
      dismiss: () => {},
    }
    render(
      <PlansContext.Provider value={value}>
        <Today name="Ann" profile={DEFAULT_PROFILE} />
      </PlansContext.Provider>,
    )
    expect(screen.getByText(/Strength keeper · Core · 20 min/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute(
      'href',
      expect.stringContaining('f=core'),
    )
    expect(screen.getByRole('link', { name: 'Review' })).toHaveAttribute(
      'href',
      '#/plan?r=strength&m=20&f=core',
    )
  })

  it('links to the starter sets', () => {
    state.value = schedule([])
    renderToday()
    expect(screen.getByRole('link', { name: 'Starter sets' })).toHaveAttribute('href', '#/starters')
  })
})

describe('Today: position (019)', () => {
  const group = () => screen.getByRole('group', { name: 'Position' })
  const chip = (name: string) => within(group()).getByRole('button', { name })
  const chips = () =>
    within(group())
      .getAllByRole('button')
      .map((b) => b.textContent)
  const session = (name: RegExp) => screen.getByRole('button', { name })
  const planLink = () => screen.getByRole('link', { name: /^Plan my/ })

  it('starts at Any position, and plans with the chosen one', async () => {
    state.value = schedule([])
    renderToday()
    expect(chips()).toEqual(['Any position', 'Standing only', 'Chair only', 'Mat only'])
    expect(chip('Any position')).toHaveAttribute('aria-pressed', 'true')
    expect(planLink()).toHaveAttribute('href', '#/plan?r=calm&m=15')
    await userEvent.click(chip('Standing only'))
    expect(planLink()).toHaveTextContent('Plan my 15-minute calm morning, standing only')
    expect(planLink()).toHaveAttribute('href', '#/plan?r=calm&m=15&p=standing')
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Focus' })).getByRole('button', { name: 'Core' }),
    )
    expect(planLink()).toHaveTextContent('for core, standing only')
    expect(planLink()).toHaveAttribute('href', '#/plan?r=calm&m=15&f=core&p=standing')
    await userEvent.click(session(/Strength keeper/))
    await userEvent.click(screen.getByRole('button', { name: '30 min' }))
    expect(planLink()).toHaveAttribute('href', '#/plan?r=strength&m=30&f=core&p=standing')
  })

  it('offers only what can work, and remembers the choice', async () => {
    state.value = schedule([])
    renderToday()
    await userEvent.click(chip('Mat only'))
    await userEvent.click(session(/Desk break/))
    expect(chips()).toEqual(['Any position', 'Standing only', 'Chair only'])
    expect(chip('Any position')).toHaveAttribute('aria-pressed', 'true')
    expect(planLink().getAttribute('href')).not.toContain('p=')
    await userEvent.click(session(/Cardio/))
    expect(chips()).toEqual(['Any position', 'Standing only'])
    await userEvent.click(session(/Strength keeper/))
    expect(chip('Mat only')).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers no Chair only without a chair', () => {
    state.value = schedule([])
    render(<Today name="Ann" profile={{ ...DEFAULT_PROFILE, equipment: ['mat'] }} />)
    expect(chips()).toEqual(['Any position', 'Standing only', 'Mat only'])
  })

  it('shows the position on the planned session and keeps it in the links', () => {
    state.value = schedule([])
    const plan: KeptPlan = {
      id: 'strength-20-core-standing',
      routine: 'strength',
      minutes: 20,
      focus: 'core',
      position: 'standing',
      generation: 0,
      items: [],
      notes: [],
      shortOfTime: false,
      plannedAt: NOW,
      viewedAt: NOW,
      usedAt: null,
      sessionId: null,
    }
    const value: PlansValue = {
      uid: 'u',
      plans: [plan],
      latestUnused: plan,
      put: () => {},
      setItems: () => {},
      viewed: () => {},
      dismiss: () => {},
    }
    render(
      <PlansContext.Provider value={value}>
        <Today name="Ann" profile={DEFAULT_PROFILE} />
      </PlansContext.Provider>,
    )
    expect(screen.getByText(/Strength keeper · Core · Standing only · 20 min/)).toBeInTheDocument()
    for (const name of ['Start', 'Review']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute(
        'href',
        expect.stringContaining('p=standing'),
      )
    }
  })
})

describe('Today: removing the planned session (020)', () => {
  const plan: KeptPlan = {
    id: 'strength-20',
    routine: 'strength',
    minutes: 20,
    focus: 'full',
    position: 'any',
    generation: 0,
    items: [],
    notes: [],
    shortOfTime: false,
    plannedAt: NOW,
    viewedAt: NOW,
    usedAt: null,
    sessionId: null,
  }

  it('removes it only once confirmed', async () => {
    state.value = schedule([])
    const dismiss = vi.fn()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true)
    const value: PlansValue = {
      uid: 'u',
      plans: [plan],
      latestUnused: plan,
      put: () => {},
      setItems: () => {},
      viewed: () => {},
      dismiss,
    }
    render(
      <PlansContext.Provider value={value}>
        <Today name="Ann" profile={DEFAULT_PROFILE} />
      </PlansContext.Provider>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(dismiss).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(dismiss).toHaveBeenCalledWith('strength-20')
    confirm.mockRestore()
  })
})
