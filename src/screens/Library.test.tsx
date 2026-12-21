import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LibraryContext, type LibraryValue } from '../app/libraryContext'
import { MarksProvider } from '../app/marks'
import { allExercises } from '../exercises'
import { fromDoc } from '../exercises/custom'
import { focusFit } from '../exercises/focus'
import { Library } from './Library'

const setMark = vi.hoisted(() => vi.fn(async () => {}))
vi.mock('../data/repo/marks', () => ({
  watchMarks: (_uid: string, onData: (m: Record<string, string>) => void) => {
    onData({ 'dead-bug': 'favourite', 'glute-bridge': 'notForMe' })
    return () => {}
  },
  setMark,
}))

function renderLibrary() {
  render(
    <MarksProvider uid="u1">
      <Library />
    </MarksProvider>,
  )
}

const cards = () => within(screen.getByRole('list')).getAllByRole('listitem')

describe('Library', () => {
  it('lists every exercise with name and dose', () => {
    renderLibrary()
    expect(cards()).toHaveLength(allExercises.length)
    expect(screen.getByText('Bird dog')).toBeInTheDocument()
    expect(screen.getAllByText(/recommended/).length).toBeGreaterThan(0)
  })

  it('searches by body area', async () => {
    renderLibrary()
    await userEvent.type(screen.getByLabelText('Search exercises'), 'shoulders')
    const names = cards().map((c) => within(c).getByRole('link').textContent)
    expect(names.some((n) => n?.includes('Shoulder rotations'))).toBe(true)
    expect(names.some((n) => n?.includes('Glute bridge'))).toBe(false)
  })

  it('filters by technique and by favourites', async () => {
    renderLibrary()
    await userEvent.click(screen.getByRole('button', { name: 'Yoga' }))
    expect(cards().every((c) => within(c).getByText('Yoga'))).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Favourites' }))
    expect(cards()).toHaveLength(1)
    expect(screen.getByText('Dead bug')).toBeInTheDocument()
  })

  it('shows marks and toggles a favourite', async () => {
    renderLibrary()
    expect(screen.getByText('Not for me')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Add Bird dog to favourites' }))
    expect(setMark).toHaveBeenCalledWith('u1', 'bird-dog', 'favourite')
  })

  it('shows an empty state that clears the search', async () => {
    renderLibrary()
    await userEvent.type(screen.getByLabelText('Search exercises'), 'zzz')
    expect(screen.getByText('No exercises match.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear search and filters' }))
    expect(cards()).toHaveLength(allExercises.length)
  })
})

describe('Library: focus (013 US3)', () => {
  const names = () => cards().map((c) => within(c).getByRole('link').textContent ?? '')
  const focusChip = (name: string) =>
    within(screen.getByRole('group', { name: 'Focus' })).getByRole('button', { name })

  it('offers Any focus and the seven focuses', () => {
    renderLibrary()
    const group = screen.getByRole('group', { name: 'Focus' })
    expect(within(group).getAllByRole('button')).toHaveLength(8)
    expect(focusChip('Any focus')).toHaveAttribute('aria-pressed', 'true')
  })

  it('lists only exercises that fit, fully fitting ones first', async () => {
    renderLibrary()
    await userEvent.click(focusChip('Back'))
    const shown = cards().length
    expect(shown).toBeGreaterThan(5)
    expect(shown).toBeLessThan(allExercises.length)
    const fits = allExercises.filter((e) => focusFit(e, 'back') > 0)
    expect(shown).toBe(fits.length)
    // The first card is a fully fitting exercise, and every partly fitting one comes after them.
    const fitByName = new Map(fits.map((e) => [e.name, focusFit(e, 'back')]))
    const order = names().map((n) => [...fitByName].find(([name]) => n.includes(name))?.[1])
    expect(order[0]).toBe(2)
    expect(order).toEqual([...order].sort((a, b) => (b ?? 0) - (a ?? 0)))
  })

  it('combines with a technique chip and with search', async () => {
    renderLibrary()
    await userEvent.click(focusChip('Neck & shoulders'))
    await userEvent.click(screen.getByRole('button', { name: 'Tai chi' }))
    expect(cards().length).toBeGreaterThan(3)
    expect(cards().every((c) => within(c).getByText('Tai chi'))).toBe(true)
    await userEvent.type(screen.getByLabelText('Search exercises'), 'zzz')
    expect(screen.getByText('No exercises match.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear search and filters' }))
    expect(cards()).toHaveLength(allExercises.length)
    expect(focusChip('Any focus')).toHaveAttribute('aria-pressed', 'true')
  })

  it('is there when adding to a set', () => {
    render(
      <MarksProvider uid="u1">
        <Library addTo="s1" phase="main" />
      </MarksProvider>,
    )
    expect(screen.getByRole('group', { name: 'Focus' })).toBeInTheDocument()
  })
})

describe('exercises added in the app (spec 008)', () => {
  const towel = fromDoc('custom-towel', {
    name: 'Towel calf stretch',
    technique: 'stretching',
    worksAreas: ['calves'],
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    steps: ['Pull gently.'],
    createdBy: 'u2',
    createdByName: 'Alice',
  })!

  function renderWithAdded() {
    const value: LibraryValue = {
      all: [...allExercises, towel],
      ready: true,
      version: 1,
      uid: 'u1',
      add: vi.fn(() => 'custom-new'),
      update: vi.fn(),
      remove: vi.fn(),
    }
    render(
      <LibraryContext.Provider value={value}>
        <MarksProvider uid="u1">
          <Library />
        </MarksProvider>
      </LibraryContext.Provider>,
    )
  }

  it('offers Add exercise and counts added exercises', () => {
    renderWithAdded()
    expect(screen.getByRole('link', { name: '+ Add exercise' })).toHaveAttribute(
      'href',
      '#/library/new',
    )
    expect(cards()).toHaveLength(allExercises.length + 1)
  })

  it('shows only added exercises with the Added filter, marked with who added them', async () => {
    renderWithAdded()
    await userEvent.click(screen.getByRole('button', { name: 'Added' }))
    expect(cards()).toHaveLength(1)
    expect(within(cards()[0]).getByText('Added by Alice')).toBeInTheDocument()
    expect(within(cards()[0]).getByRole('img', { name: /Towel calf stretch/ })).toBeInTheDocument()
  })

  it('finds them by search', async () => {
    renderWithAdded()
    await userEvent.type(screen.getByLabelText('Search exercises'), 'towel')
    expect(cards()).toHaveLength(1)
  })
})
