// Add and edit form for exercises added in the app (spec 008 US1, US2, US4, US5).
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LibraryContext, type LibraryValue } from '../app/libraryContext'
import { allExercises, getExercise, setAddedExercises } from '../exercises'
import { fromDoc } from '../exercises/custom'
import { ExerciseForm } from './ExerciseForm'

const replaceRoute = vi.hoisted(() => vi.fn())
const navigate = vi.hoisted(() => vi.fn())
vi.mock('../app/router', async (orig) => ({
  ...(await orig<typeof import('../app/router')>()),
  replaceRoute,
  navigate,
}))

const mine = fromDoc('custom-mine', {
  name: 'Towel calf stretch',
  technique: 'stretching',
  worksAreas: ['calves'],
  loadsAreas: [],
  equipment: ['none'],
  position: 'standing',
  level: 'beginner',
  intensity: 'gentle',
  phases: ['cooldown'],
  tags: [],
  dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
  secondsPerRep: 4,
  steps: ['Loop a towel round your foot.', 'Pull gently.'],
  cues: ['Knee straight'],
  breathing: '',
  createdBy: 'u1',
  createdByName: 'Anna',
})!
const theirs = { ...mine, id: 'custom-theirs', addedBy: { uid: 'u2', name: 'Alice' } }

function renderForm(id?: string) {
  setAddedExercises([mine, theirs])
  const value: LibraryValue = {
    all: [...allExercises, mine, theirs],
    ready: true,
    version: 1,
    uid: 'u1',
    add: vi.fn(() => 'custom-new'),
    update: vi.fn(),
    remove: vi.fn(),
  }
  render(
    <LibraryContext.Provider value={value}>
      <ExerciseForm id={id} />
    </LibraryContext.Provider>,
  )
  return value
}

const chip = (group: string, name: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('button', { name })

afterEach(() => {
  setAddedExercises([])
  replaceRoute.mockClear()
  navigate.mockClear()
  vi.restoreAllMocks()
})

describe('ExerciseForm: add (US1)', () => {
  it('blocks an empty save and shows each problem by its field', async () => {
    const value = renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Save exercise' }))
    expect(screen.getByText('Give it a name.')).toBeInTheDocument()
    expect(screen.getByText('Choose a technique.')).toBeInTheDocument()
    expect(screen.getByText('Choose at least one body area.')).toBeInTheDocument()
    expect(screen.getByText('Add at least one step.')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(value.add).not.toHaveBeenCalled()
  })

  it('tells the person who will see a photo', () => {
    renderForm()
    expect(
      screen.getByText('Everyone you share FitMe with will see this photo.'),
    ).toBeInTheDocument()
  })

  it('saves a valid exercise and opens it', async () => {
    const value = renderForm()
    await userEvent.type(screen.getByLabelText('Name'), 'Wall angels')
    await userEvent.click(chip('Technique', 'Mobility'))
    await userEvent.click(chip('Body areas it works', 'shoulders'))
    await userEvent.click(chip('Position', 'Standing'))
    await userEvent.click(chip('Parts of a session', 'Warm-up'))
    await userEvent.type(screen.getByLabelText('Steps'), 'Stand with your back to a wall.')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Ask for a drawn figure' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save exercise' }))
    expect(value.add).toHaveBeenCalledWith({
      name: 'Wall angels',
      technique: 'mobility',
      worksAreas: ['shoulders'],
      loadsAreas: [],
      equipment: ['none'],
      position: 'standing',
      level: 'beginner',
      intensity: 'gentle',
      phases: ['warmup'],
      tags: [],
      dose: { kind: 'reps', reps: 10, range: [8, 12], sets: 1, perSide: false },
      secondsPerRep: 4,
      steps: ['Stand with your back to a wall.'],
      cues: [],
      breathing: '',
      figureWanted: true,
    })
    expect(replaceRoute).toHaveBeenCalledWith({ name: 'exercise', id: 'custom-new' })
  })

  it('keeps No equipment and the rest apart', async () => {
    renderForm()
    await userEvent.click(chip('Equipment', 'Mat'))
    expect(chip('Equipment', 'No equipment')).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(chip('Equipment', 'No equipment'))
    expect(chip('Equipment', 'Mat')).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('ExerciseForm: look it up (US4)', () => {
  it('suggests library exercises with a similar name and search links', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Name'), 'calf')
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'Search videos' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/results?search_query=calf%20exercise%20how%20to',
    )
    expect(screen.getByRole('link', { name: 'Search the web' })).toHaveAttribute('target', '_blank')
  })

  it('starts from a suggestion, keeping the name', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Name'), 'Bird dog variation')
    const row = screen.getByText('Bird dog').closest('li')!
    await userEvent.click(within(row).getByRole('button', { name: 'Start from this' }))
    const bird = getExercise('bird-dog')!
    expect(screen.getByLabelText('Name')).toHaveValue('Bird dog variation')
    expect(screen.getByLabelText('Steps')).toHaveValue(bird.standard.steps.join('\n'))
    expect(chip('Technique', 'Strength')).toHaveAttribute(
      'aria-pressed',
      String(bird.technique === 'strength'),
    )
  })

  it('asks before replacing details already filled in', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderForm()
    await userEvent.type(screen.getByLabelText('Name'), 'Bird dog variation')
    await userEvent.type(screen.getByLabelText('Steps'), 'My own step')
    const row = screen.getByText('Bird dog').closest('li')!
    await userEvent.click(within(row).getByRole('button', { name: 'Start from this' }))
    expect(confirm).toHaveBeenCalled()
    expect(screen.getByLabelText('Steps')).toHaveValue('My own step')
    await userEvent.click(within(row).getByRole('button', { name: 'Open' }))
    expect(navigate).not.toHaveBeenCalled()
  })
})

describe('ExerciseForm: edit (US2)', () => {
  it('fills in the exercise and saves only what changed', async () => {
    const value = renderForm('custom-mine')
    expect(screen.getByLabelText('Name')).toHaveValue('Towel calf stretch')
    expect(screen.queryByText('Already in the library?')).not.toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Name'))
    await userEvent.type(screen.getByLabelText('Name'), 'Calf stretch')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(value.update).toHaveBeenCalledWith('custom-mine', { name: 'Calf stretch' })
    expect(replaceRoute).toHaveBeenCalledWith({ name: 'exercise', id: 'custom-mine' })
  })

  it('refuses to edit someone else’s exercise', () => {
    renderForm('custom-theirs')
    expect(
      screen.getByText('Only the person who added this exercise can change it.'),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument()
  })
})
