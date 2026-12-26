// The exercise page's Take care note and equipment (016).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MarksProvider } from '../app/marks'
import { SetsContext, type SetsValue } from '../app/setsContext'
import { getExercise } from '../exercises'
import { DEFAULT_PROFILE } from '../profile/types'
import { ExerciseDetail } from './ExerciseDetail'

vi.mock('../data/repo/users', () => ({ saveProfile: vi.fn(async () => {}) }))
vi.mock('../data/repo/marks', () => ({
  watchMarks: (_uid: string, onData: (m: object) => void) => {
    onData({})
    return () => {}
  },
  setMark: vi.fn(),
}))

function renderPage(id: string, profile = DEFAULT_PROFILE) {
  const sets: SetsValue = {
    sets: [],
    create: vi.fn(() => 'new-id'),
    saveItems: vi.fn(),
    rename: vi.fn(),
    remove: vi.fn(),
  }
  render(
    <MarksProvider uid="u1">
      <SetsContext.Provider value={sets}>
        <ExerciseDetail id={id} uid="u1" profile={profile} />
      </SetsContext.Provider>
    </MarksProvider>,
  )
}

const careNote = () => screen.getByRole('region', { name: /Take care/ })

describe('Exercise page: Take care (016)', () => {
  it('shows the exercise’s Take care note', () => {
    renderPage('chair-dip')
    expect(careNote()).toHaveTextContent(getExercise('chair-dip')!.caution)
  })

  it('shows a version’s own note and equipment when that version is chosen', async () => {
    renderPage('kettlebell-row')
    const row = getExercise('kettlebell-row')!
    expect(careNote()).toHaveTextContent(row.caution)
    expect(screen.getByText('Kettlebell, Chair')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Harder' }))
    expect(careNote()).toHaveTextContent(row.harder!.caution!)
    expect(screen.getByText('Kettlebell')).toBeInTheDocument()
  })
})

describe('Exercise page: gear line (017)', () => {
  const withBlocks = {
    ...DEFAULT_PROFILE,
    equipment: [...DEFAULT_PROFILE.equipment, 'block' as const],
  }
  const line = () => screen.queryByText('With blocks:', { exact: false })
  const text = getExercise('forward-fold')!.standard.withGear!.text

  it('shows it to a person with blocks, on the versions that have one', async () => {
    renderPage('forward-fold', withBlocks)
    expect(line()!.closest('p')).toHaveTextContent(text)
    for (const version of ['Easier', 'Harder']) {
      await userEvent.click(screen.getByRole('button', { name: version }))
      expect(line()).not.toBeInTheDocument()
    }
  })

  it('shows none without blocks', () => {
    renderPage('forward-fold')
    expect(line()).not.toBeInTheDocument()
  })
})
