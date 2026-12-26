import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PROFILE } from '../profile/types'
import { Profile } from './Profile'

const saveProfile = vi.hoisted(() => vi.fn(async () => {}))
vi.mock('../data/repo/users', () => ({ saveProfile }))
vi.mock('../auth/signIn', () => ({ signOutUser: vi.fn() }))
const engine = vi.hoisted(() => ({ previewMood: vi.fn(), previewCues: vi.fn() }))
vi.mock('../sound/engine', () => engine)

afterEach(() => vi.clearAllMocks())

const user = { uid: 'u1', email: 'owner@example.com', displayName: 'Owner' }

describe('Profile: figure style', () => {
  it('shows Classic selected by default and saves Doodle when picked', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const group = screen.getByRole('group', { name: 'Figure style' })
    expect(within(group).getByRole('button', { name: 'Classic' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await u.click(within(group).getByRole('button', { name: 'Doodle' }))
    expect(saveProfile).toHaveBeenCalledWith('u1', { figureStyle: 'doodle' })
  })

  it('shows Doodle selected when chosen', () => {
    render(
      <Profile user={user} record={null} profile={{ ...DEFAULT_PROFILE, figureStyle: 'doodle' }} />,
    )
    const group = screen.getByRole('group', { name: 'Figure style' })
    expect(within(group).getByRole('button', { name: 'Doodle' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Profile: equipment (012)', () => {
  it('offers Kettlebell, off by default, and saves it when ticked', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const group = screen.getByRole('group', { name: 'Equipment' })
    const chip = within(group).getByRole('button', { name: 'Kettlebell' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    expect(within(group).getByRole('button', { name: 'Mat' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await u.click(chip)
    expect(saveProfile).toHaveBeenCalledWith('u1', {
      equipment: [...DEFAULT_PROFILE.equipment, 'kettlebell'],
    })
  })
})

describe('Profile: yoga strap and blocks (016)', () => {
  it('offers both, off by default, and saves Yoga blocks when ticked', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const group = screen.getByRole('group', { name: 'Equipment' })
    const strap = within(group).getByRole('button', { name: 'Yoga strap' })
    const blocks = within(group).getByRole('button', { name: 'Yoga blocks' })
    expect(strap).toHaveAttribute('aria-pressed', 'false')
    expect(blocks).toHaveAttribute('aria-pressed', 'false')
    await u.click(blocks)
    expect(saveProfile).toHaveBeenCalledWith('u1', {
      equipment: [...DEFAULT_PROFILE.equipment, 'block'],
    })
  })
})

describe('Profile: sound (009)', () => {
  it('starts with music off and cues on, and saves changes', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const music = screen.getByRole('group', { name: 'Music during sessions' })
    const cues = screen.getByRole('group', { name: 'Sound cues' })
    expect(within(music).getByRole('button', { name: 'Off' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(cues).getByRole('button', { name: 'On' })).toHaveAttribute('aria-pressed', 'true')
    await u.click(within(music).getByRole('button', { name: 'On' }))
    expect(saveProfile).toHaveBeenCalledWith('u1', { sessionMusic: true })
    await u.click(within(cues).getByRole('button', { name: 'Off' }))
    expect(saveProfile).toHaveBeenCalledWith('u1', { soundCues: false })
  })

  it('lets music follow each exercise or the whole session (023)', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const group = screen.getByRole('group', { name: 'Music follows' })
    expect(within(group).getByRole('button', { name: 'Each exercise' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText(/Music suits each exercise/)).toBeInTheDocument()
    await u.click(within(group).getByRole('button', { name: 'Whole session' }))
    expect(saveProfile).toHaveBeenCalledExactlyOnceWith('u1', { musicFollows: 'session' })
  })

  it('explains the whole-session choice when chosen (023)', () => {
    const profile = { ...DEFAULT_PROFILE, musicFollows: 'session' as const }
    render(<Profile user={user} record={null} profile={profile} />)
    expect(screen.getByText(/One mood from start to end/)).toBeInTheDocument()
    expect(screen.queryByText(/Music suits each exercise/)).not.toBeInTheDocument()
  })

  it('plays samples and links to song ideas', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    await u.click(screen.getByRole('button', { name: 'Upbeat' }))
    expect(engine.previewMood).toHaveBeenCalledWith('upbeat')
    await u.click(screen.getByRole('button', { name: 'Cues' }))
    expect(engine.previewCues).toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'Song ideas for your playlist' })).toHaveAttribute(
      'href',
      '#/songs',
    )
  })
})

describe('Profile: in a session (014)', () => {
  it('asks after new exercises by default and saves Every exercise when picked', async () => {
    const u = userEvent.setup()
    render(<Profile user={user} record={null} profile={DEFAULT_PROFILE} />)
    const group = screen.getByRole('group', { name: 'Ask how it went' })
    expect(within(group).getByRole('button', { name: 'New exercises' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await u.click(within(group).getByRole('button', { name: 'Every exercise' }))
    expect(saveProfile).toHaveBeenCalledWith('u1', { askRating: 'all' })
  })

  it('shows Every exercise selected when chosen', () => {
    render(<Profile user={user} record={null} profile={{ ...DEFAULT_PROFILE, askRating: 'all' }} />)
    const group = screen.getByRole('group', { name: 'Ask how it went' })
    expect(within(group).getByRole('button', { name: 'Every exercise' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
