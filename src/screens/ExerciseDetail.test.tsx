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

function renderPage(id: string) {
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
        <ExerciseDetail id={id} uid="u1" profile={DEFAULT_PROFILE} />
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
