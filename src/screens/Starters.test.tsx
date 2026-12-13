import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SetsContext, type SetsValue } from '../app/setsContext'
import { DEFAULT_PROFILE, type Profile } from '../profile/types'
import { setMinutes } from '../sets/minutes'
import { STARTER_SETS } from '../sets/starters'
import { Starters } from './Starters'

const create = vi.fn(() => 'new-set')

function renderStarters(profile: Profile | null = DEFAULT_PROFILE) {
  const value: SetsValue = {
    sets: [],
    create,
    saveItems: vi.fn(),
    rename: vi.fn(),
    remove: vi.fn(),
  }
  render(
    <SetsContext.Provider value={value}>
      <Starters profile={profile} />
    </SetsContext.Provider>,
  )
}

afterEach(() => {
  vi.clearAllMocks()
  window.location.hash = ''
})

const card = (name: string) => screen.getByRole('region', { name })

describe('Starters (013 US2)', () => {
  it('shows the eight sets with their length and exercises', () => {
    renderStarters()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(8)
    for (const s of STARTER_SETS) {
      const c = within(card(s.name))
      expect(c.getByText(`about ${setMinutes(s.items)} min`)).toBeInTheDocument()
      expect(c.getByText('Warm-up')).toBeInTheDocument()
      expect(c.getByText('Main')).toBeInTheDocument()
      expect(c.getByText('Cool-down')).toBeInTheDocument()
    }
    expect(within(card('Core starter')).getByText(/Dead bug.*Bird dog.*Plank/)).toBeInTheDocument()
  })

  it('says Kettlebell basics needs a kettlebell until the profile has one', () => {
    renderStarters()
    expect(within(card('Kettlebell basics')).getByText('Needs: kettlebell')).toBeInTheDocument()
    expect(screen.getAllByText('Needs: kettlebell')).toHaveLength(1)
  })

  it('does not say so when the profile has a kettlebell', () => {
    renderStarters({ ...DEFAULT_PROFILE, equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'] })
    expect(screen.queryByText('Needs: kettlebell')).toBeNull()
  })

  it('warns when a set loads an area the person avoids, and still allows adding it', async () => {
    renderStarters({ ...DEFAULT_PROFILE, avoidAreas: ['wrists'] })
    const arms = within(card('Chest & arms starter'))
    expect(arms.getByText('Includes exercises that load your wrists')).toBeInTheDocument()
    expect(within(card('Balance starter')).queryByText(/Includes exercises/)).toBeNull()
    await userEvent.click(arms.getByRole('button', { name: 'Add to my sets' }))
    expect(create).toHaveBeenCalledTimes(1)
  })

  it('adds a copy to the person’s sets and opens it', async () => {
    renderStarters()
    await userEvent.click(
      within(card('Legs & glutes starter')).getByRole('button', { name: 'Add to my sets' }),
    )
    const legs = STARTER_SETS.find((s) => s.id === 'legs')!
    expect(create).toHaveBeenCalledWith('Legs & glutes starter', legs.items, 'starter:legs')
    const given = (create.mock.calls[0] as unknown as [string, typeof legs.items])[1]
    expect(given).not.toBe(legs.items)
    expect(given[0]).not.toBe(legs.items[0])
    expect(given[0].dose).not.toBe(legs.items[0].dose)
    expect(window.location.hash).toBe('#/set/new-set')
  })

  it('adding twice makes two sets', async () => {
    renderStarters()
    const button = within(card('Core starter')).getByRole('button', { name: 'Add to my sets' })
    await userEvent.click(button)
    await userEvent.click(button)
    expect(create).toHaveBeenCalledTimes(2)
  })
})
