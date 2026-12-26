import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MarksProvider } from '../app/marks'
import { allExercises, cautionOf, getExercise } from '../exercises'
import type { HomeEquipment, MusicFollows } from '../profile/types'
import { SoundPrefsContext } from '../sound/prefs'
import { PlayerScreen } from './PlayerScreen'

const sessions = vi.hoisted(() => ({
  recentSessions: async () => [],
  doneExercises: vi.fn(async (): Promise<string[]> => []),
  startSession: vi.fn(() => 's1'),
  recordItems: vi.fn(),
  finishSession: vi.fn(),
}))
vi.mock('../data/repo/sessions', () => sessions)
const marksRepo = vi.hoisted(() => ({
  watchMarks: () => () => {},
  setMark: vi.fn(async () => {}),
}))
vi.mock('../data/repo/marks', () => marksRepo)
const engine = vi.hoisted(() => ({
  audioRunning: vi.fn(() => true),
  playCue: vi.fn(),
  startMusic: vi.fn(),
  stopMusic: vi.fn(),
  unlockAudio: vi.fn(),
  setAudioWanted: vi.fn(),
}))
vi.mock('../sound/engine', () => engine)

function renderPlayer(
  routine: string,
  version?: string,
  sound = {
    music: false,
    cues: false,
    musicFollows: 'exercise' as MusicFollows,
    setMusic: vi.fn(),
  },
  askRating?: 'new' | 'all',
  equipment?: HomeEquipment[],
) {
  render(
    <SoundPrefsContext.Provider value={sound}>
      <MarksProvider uid="u1">
        <PlayerScreen
          routine={routine}
          version={version}
          uid="u1"
          askRating={askRating}
          equipment={equipment}
        />
      </MarksProvider>
    </SoundPrefsContext.Provider>,
  )
  return sound
}

/** Taps Start and lets the 3-2-1 run out (fake timers must be on). */
function startTimed() {
  act(() => {
    screen.getByRole('button', { name: 'Start' }).click()
  })
  act(() => {
    vi.advanceTimersByTime(3000)
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
  sessions.doneExercises.mockImplementation(async () => [])
})

describe('PlayerScreen', () => {
  it('starts the sample session on the first favourite', () => {
    renderPlayer('sample')
    expect(screen.getByRole('heading', { name: 'Pelvic tilts' })).toBeInTheDocument()
    expect(screen.getByText(/1 of 8/)).toBeInTheDocument()
    expect(sessions.startSession).toHaveBeenCalledWith('u1', 'sample')
  })

  it('runs a single exercise: one Done, rating, summary, saved', async () => {
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    expect(screen.getByText('reps · 2 sets')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Set done' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('dialog', { name: 'How was Glute bridge?' })).toBeInTheDocument()
    expect(screen.queryByText(/More next time|Easier next time|Keep it/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Just right/ }))
    expect(screen.getByRole('heading', { name: 'Session done' })).toBeInTheDocument()
    expect(screen.getByText(/1 done · 0 skipped · 1 rated/)).toBeInTheDocument()
    expect(screen.getByText(/you’ll see them in Progress/)).toBeInTheDocument()
    expect(screen.queryByText(/planner arrives/)).not.toBeInTheDocument()
    expect(sessions.finishSession).toHaveBeenCalledWith(
      'u1',
      's1',
      [{ exerciseId: 'glute-bridge', version: 'standard', outcome: 'done', rating: 'right' }],
      0,
    )
  })

  it('Skip next time marks the exercise Not for me and moves on (006 US3)', async () => {
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    await user.click(screen.getByRole('button', { name: /Skip next time/ }))
    expect(marksRepo.setMark).toHaveBeenCalledWith('u1', 'glute-bridge', 'notForMe')
    expect(screen.getByRole('heading', { name: 'Session done' })).toBeInTheDocument()
    expect(screen.getByText(/1 done · 0 skipped · 0 rated/)).toBeInTheDocument()
    expect(screen.getByText(/Glute bridge won’t be suggested again/)).toBeInTheDocument()
    expect(sessions.finishSession).toHaveBeenCalledWith(
      'u1',
      's1',
      [{ exerciseId: 'glute-bridge', version: 'standard', outcome: 'done', rating: null }],
      0,
    )
  })

  it('shows the pace next to the figure once the exercise runs (006 US2)', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    renderPlayer('single:figure-four')
    startTimed()
    expect(screen.getByLabelText('Pace: Hold')).toBeInTheDocument()
  })

  it('counts down a timed hold and pauses', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    renderPlayer('single:figure-four')
    startTimed()
    expect(screen.getByText('0:30')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByText('0:28')).toBeInTheDocument()
    act(() => {
      screen.getByRole('button', { name: 'Pause' }).click()
    })
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByText('0:28')).toBeInTheDocument()
    expect(screen.getByText('Paused')).toHaveAttribute('data-shown', 'true')
    // Skipping saves the outcome with the active (unpaused) seconds only: the 3 s count-in and
    // the 2 s of the hold, not the 3 s while paused.
    act(() => {
      screen.getByRole('button', { name: 'Skip exercise' }).click()
    })
    expect(sessions.finishSession).toHaveBeenLastCalledWith(
      'u1',
      's1',
      [{ exerciseId: 'figure-four', version: 'standard', outcome: 'skipped', rating: null }],
      5,
    )
  })
})

describe('PlayerScreen ready view (014, timed exercises only since 015)', () => {
  it('opens a timed exercise on Ready to start? with its time and equipment, and waits', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    renderPlayer('single:figure-four')
    expect(screen.getByText('Ready to start?')).toBeInTheDocument()
    expect(screen.getByText('0:30')).toBeInTheDocument()
    expect(screen.getByText(/Needs: |No equipment/)).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText('Ready to start?')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeInTheDocument()
    // Waiting adds no session time.
    act(() => {
      screen.getByRole('button', { name: 'Skip exercise' }).click()
    })
    expect(sessions.finishSession).toHaveBeenLastCalledWith('u1', 's1', expect.any(Array), 0)
  })

  it('counts 3-2-1 after Start for a timed exercise, then runs its full clock', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    renderPlayer('single:figure-four')
    expect(screen.getByText('0:30')).toBeInTheDocument()
    act(() => {
      screen.getByRole('button', { name: 'Start' }).click()
    })
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Starting…' })).toBeDisabled()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByText('1')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('0:30')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Finish early' })).toBeInTheDocument()
  })

  it('starts a repetition exercise at once, with no Start, Done and Pause (015)', () => {
    renderPlayer('single:glute-bridge')
    expect(screen.queryByText('Ready to start?')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start' })).not.toBeInTheDocument()
    expect(screen.getByText('reps · 2 sets')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Not for me' })).toBeInTheDocument()
  })

  it('Not for me marks the exercise, says so, and moves to the next exercise', async () => {
    const user = userEvent.setup()
    renderPlayer('sample')
    await user.click(screen.getByRole('button', { name: 'Not for me' }))
    expect(marksRepo.setMark).toHaveBeenCalledWith('u1', 'pelvic-tilts', 'notForMe')
    expect(screen.getByText(/Pelvic tilts won’t be suggested again/)).toBeInTheDocument()
    expect(screen.getByText(/2 of 8/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
    expect(sessions.recordItems).toHaveBeenLastCalledWith(
      'u1',
      's1',
      [{ exerciseId: 'pelvic-tilts', version: 'standard', outcome: 'skipped', rating: null }],
      0,
    )
  })

  it('Skip records the exercise as skipped and shows the next one', async () => {
    const user = userEvent.setup()
    renderPlayer('sample')
    await user.click(screen.getByRole('button', { name: 'Skip exercise' }))
    expect(screen.getByText(/2 of 8/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cat–cow' })).toBeInTheDocument()
    expect(marksRepo.setMark).not.toHaveBeenCalled()
  })

  it('Previous goes back to the earlier exercise', async () => {
    const user = userEvent.setup()
    renderPlayer('sample')
    await user.click(screen.getByRole('button', { name: 'Skip exercise' }))
    await user.click(screen.getByRole('button', { name: 'Previous exercise' }))
    expect(screen.getByText(/1 of 8/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
  })
})

describe('PlayerScreen asking how it went (014)', () => {
  const noSound = {
    music: false,
    cues: false,
    musicFollows: 'exercise' as MusicFollows,
    setMusic: vi.fn(),
  }

  it('skips the question for an exercise done before', async () => {
    sessions.doneExercises.mockResolvedValueOnce(['glute-bridge'])
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await act(async () => {}) // the history arrives
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog', { name: /How was/ })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Session done' })).toBeInTheDocument()
    expect(sessions.finishSession).toHaveBeenCalledWith(
      'u1',
      's1',
      [{ exerciseId: 'glute-bridge', version: 'standard', outcome: 'done', rating: null }],
      0,
    )
  })

  it('asks for a new exercise', async () => {
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('dialog', { name: 'How was Glute bridge?' })).toBeInTheDocument()
  })

  it('asks after every exercise when the profile says so, even for one done before', async () => {
    sessions.doneExercises.mockResolvedValue(['glute-bridge'])
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge', undefined, noSound, 'all')
    await act(async () => {}) // the history arrives (016 reads it for How to)
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('dialog', { name: 'How was Glute bridge?' })).toBeInTheDocument()
  })

  it('asks while the history has not arrived, or could not be read', async () => {
    sessions.doneExercises.mockRejectedValueOnce(new Error('offline'))
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('dialog', { name: 'How was Glute bridge?' })).toBeInTheDocument()
  })
})

describe('PlayerScreen How to (014)', () => {
  // Exercises the person has done before: How to starts closed (016 opens it for new ones).
  beforeEach(() => {
    sessions.doneExercises.mockResolvedValue(allExercises.map((e) => e.id))
  })

  it('hides the cues and the range until How to is opened, and closes them again', async () => {
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await act(async () => {}) // the history arrives
    const cue = getExercise('glute-bridge')!.standard.cues[0]
    expect(screen.queryByText(cue)).not.toBeInTheDocument()
    expect(screen.queryByText(/recommended/)).not.toBeInTheDocument()
    const toggle = screen.getByRole('button', { name: 'How to' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(cue)).toBeInTheDocument()
    expect(screen.getByText(/recommended/)).toBeInTheDocument()
    await user.click(toggle)
    expect(screen.queryByText(cue)).not.toBeInTheDocument()
  })

  it('starts the next exercise closed, and also when going back', async () => {
    const user = userEvent.setup()
    renderPlayer('sample')
    await act(async () => {}) // the history arrives
    await user.click(screen.getByRole('button', { name: 'How to' }))
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByRole('button', { name: 'Skip exercise' }))
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByRole('button', { name: 'How to' }))
    await user.click(screen.getByRole('button', { name: 'Previous exercise' }))
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('PlayerScreen Take care (016)', () => {
  const note = (id: string) => {
    const e = getExercise(id)!
    return cautionOf(e, e.standard)
  }

  it('opens How to with the Take care note for an exercise never done before', async () => {
    sessions.doneExercises.mockResolvedValue([])
    renderPlayer('single:glute-bridge')
    await act(async () => {}) // the history arrives
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(note('glute-bridge'))).toBeInTheDocument()
  })

  it('keeps How to closed for an exercise done before; the note is inside it', async () => {
    sessions.doneExercises.mockResolvedValue(['glute-bridge'])
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge')
    await act(async () => {})
    expect(screen.queryByText(note('glute-bridge'))).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'How to' }))
    expect(screen.getByText(note('glute-bridge'))).toBeInTheDocument()
  })

  it('stays closed while the history is unknown or cannot be read', async () => {
    sessions.doneExercises.mockRejectedValueOnce(new Error('offline'))
    renderPlayer('single:glute-bridge')
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens for a new exercise even when ratings are asked after every exercise', async () => {
    sessions.doneExercises.mockResolvedValue([])
    renderPlayer('single:glute-bridge', undefined, undefined, 'all')
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('PlayerScreen gear line (017)', () => {
  const fold = getExercise('forward-fold')!
  const open = (equipment?: HomeEquipment[]) =>
    renderPlayer('single:forward-fold', undefined, undefined, undefined, equipment)

  it('shows it in How to after Take care and before the range', async () => {
    sessions.doneExercises.mockResolvedValue([])
    open(['block'])
    await act(async () => {}) // the history arrives
    const panel = document.getElementById('how-to')!
    const [care, gear, range] = [...panel.querySelectorAll('p')]
    expect(care).toHaveTextContent('Take care:')
    expect(gear).toHaveTextContent(`With blocks: ${fold.standard.withGear!.text}`)
    expect(range).toHaveTextContent('recommended')
  })

  it('shows none to a person without blocks', async () => {
    sessions.doneExercises.mockResolvedValue([])
    open()
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByText('With blocks:')).not.toBeInTheDocument()
  })

  it('leaves How to closed for an exercise done before', async () => {
    sessions.doneExercises.mockResolvedValue(['forward-fold'])
    open(['block'])
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'How to' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('With blocks:')).not.toBeInTheDocument()
  })
})

describe('PlayerScreen sound (009)', () => {
  const on = (music: boolean, cues: boolean, musicFollows: MusicFollows = 'exercise') => ({
    music,
    cues,
    musicFollows,
    setMusic: vi.fn(),
  })

  it('plays no music when music is off', () => {
    renderPlayer('single:glute-bridge')
    expect(engine.startMusic).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('the music button saves the choice', async () => {
    const user = userEvent.setup()
    const sound = renderPlayer('single:glute-bridge')
    await user.click(screen.getByRole('button', { name: 'Music' }))
    expect(sound.setMusic).toHaveBeenCalledWith(true)
    expect(engine.unlockAudio).toHaveBeenCalled()
  })

  it('plays the session mood, stops quickly on pause and gently at the end', async () => {
    const user = userEvent.setup()
    renderPlayer('single:glute-bridge', undefined, on(true, false))
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true')
    // Glute bridge is a strength exercise: Steady.
    expect(engine.startMusic).toHaveBeenLastCalledWith('steady')
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(engine.stopMusic).toHaveBeenLastCalledWith(0.3)
    await user.click(screen.getByRole('button', { name: 'Resume' }))
    expect(engine.startMusic).toHaveBeenLastCalledWith('steady')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    await user.click(screen.getByRole('button', { name: /Just right/ }))
    expect(screen.getByRole('heading', { name: 'Session done' })).toBeInTheDocument()
    expect(engine.stopMusic).toHaveBeenLastCalledWith(1.5)
  })

  it('plays cues only when cues are on', async () => {
    const user = userEvent.setup()
    renderPlayer('sample', undefined, on(false, true))
    // The next rep exercise starts at once (015).
    await user.click(screen.getByRole('button', { name: 'Skip exercise' }))
    expect(engine.playCue).toHaveBeenCalledWith('start')
    expect(engine.startMusic).not.toHaveBeenCalled()
  })

  it('plays no cues when cues are off', async () => {
    const user = userEvent.setup()
    renderPlayer('sample', undefined, on(true, false))
    await user.click(screen.getByRole('button', { name: 'Skip exercise' }))
    expect(engine.playCue).not.toHaveBeenCalled()
  })

  it('asks for a tap when the browser keeps audio off', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    engine.audioRunning.mockReturnValue(false)
    renderPlayer('single:glute-bridge', undefined, on(true, true))
    act(() => {
      vi.advanceTimersByTime(600)
    })
    const tap = screen.getByRole('button', { name: 'Tap to start sound' })
    engine.audioRunning.mockReturnValue(true)
    act(() => {
      tap.click()
    })
    expect(engine.unlockAudio).toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(screen.queryByRole('button', { name: 'Tap to start sound' })).not.toBeInTheDocument()
  })
})

describe('PlayerScreen rounds (018)', () => {
  it('counts rounds in place of reps', () => {
    renderPlayer('single:neck-presses', 'standard')
    expect(screen.getByText('rounds')).toBeInTheDocument()
    expect(screen.queryByText(/^reps/)).not.toBeInTheDocument()
  })
})

describe('PlayerScreen two positions (021)', () => {
  const lunge = getExercise('low-lunge-hamstring')!
  const item = {
    exerciseId: lunge.id,
    version: 'standard' as const,
    dose: {
      kind: 'time' as const,
      seconds: 30,
      switchAt: 10,
      range: [4, 8] as [number, number],
      perSide: true,
    },
  }

  function open(items: Parameters<typeof PlayerScreen>[0]['setItems'] = [item]) {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    render(
      <SoundPrefsContext.Provider
        value={{
          music: false,
          cues: false,
          musicFollows: 'exercise' as MusicFollows,
          setMusic: vi.fn(),
        }}
      >
        <MarksProvider uid="u1">
          <PlayerScreen routine="set:x" setItems={items} uid="u1" />
        </MarksProvider>
      </SoundPrefsContext.Provider>,
    )
  }
  const pass = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000))
  const caption = () => document.querySelector('figcaption')?.textContent

  it('says when the switch comes, then that it is in the second position, on each side', () => {
    open()
    expect(screen.getByText('0:30')).toBeInTheDocument()
    expect(screen.getByText('switch at 0:20 · per side')).toBeInTheDocument()
    startTimed()
    expect(screen.getByText('switch at 0:20 · side 1 of 2')).toBeInTheDocument()
    expect(screen.getByLabelText('Pace: Hold')).toBeInTheDocument()
    expect(screen.getByText('Stay here and breathe slowly')).toBeInTheDocument()
    expect(caption()).toBe(`Next: ${lunge.standard.figure.labels[0]}`)
    pass(10)
    expect(screen.getByText('second position · side 1 of 2')).toBeInTheDocument()
    expect(caption()).toBe('')
    pass(20)
    expect(screen.getByRole('dialog', { name: 'Switch sides' })).toBeInTheDocument()
    pass(5)
    expect(screen.getByText('switch at 0:20 · side 2 of 2')).toBeInTheDocument()
    expect(caption()).toBe(`Next: ${lunge.standard.figure.labels[0]}`)
  })

  it('shows the person’s times and says to hold in How to', async () => {
    open()
    await act(async () => {})
    expect(screen.getByText('10 s, then 20 s per side')).toBeInTheDocument()
    expect(screen.getByText('Hold each position instead of counting.')).toBeInTheDocument()
    expect(screen.queryByText(/recommended/)).not.toBeInTheDocument()
  })

  it('leaves a counted exercise as it was', async () => {
    open([{ exerciseId: lunge.id, version: 'standard', dose: lunge.standard.dose }])
    await act(async () => {})
    expect(screen.getByText('reps per side')).toBeInTheDocument()
    expect(screen.getByText('4–8 recommended')).toBeInTheDocument()
    expect(screen.queryByText(/switch at|Hold each position/)).not.toBeInTheDocument()
    expect(screen.queryByText('Stay here and breathe slowly')).not.toBeInTheDocument()
  })
})

describe('PlayerScreen: music follows the exercise (023)', () => {
  const sound = (musicFollows: MusicFollows = 'exercise', music = true) => ({
    music,
    cues: false,
    musicFollows,
    setMusic: vi.fn(),
  })
  const item = (id: string) => {
    const exercise = getExercise(id)!
    return { exerciseId: id, version: 'standard' as const, dose: exercise.standard.dose }
  }
  // A stretch, cardio (timed), then two strength exercises counted in repetitions.
  const items = ['cat-cow', 'march-in-place', 'glute-bridge', 'glute-bridge'].map(item)

  function calmPlan(prefs: ReturnType<typeof sound>) {
    const ui = (value: typeof prefs) => (
      <SoundPrefsContext.Provider value={value}>
        <MarksProvider uid="u1">
          <PlayerScreen
            routine="plan"
            plan={{ routine: 'calm', minutes: 10 }}
            setItems={items}
            uid="u1"
          />
        </MarksProvider>
      </SoundPrefsContext.Provider>
    )
    const { rerender } = render(ui(prefs))
    return (next: typeof prefs) => rerender(ui(next))
  }
  const press = (user: ReturnType<typeof userEvent.setup>, name: string | RegExp) =>
    user.click(screen.getByRole('button', { name }))

  it('plays the mood of each exercise as it opens, before Start on a timed one', async () => {
    const user = userEvent.setup()
    calmPlan(sound())
    expect(engine.startMusic).toHaveBeenLastCalledWith('calm')
    await press(user, 'Skip exercise')
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(engine.startMusic).toHaveBeenLastCalledWith('upbeat')
    await press(user, 'Skip exercise')
    expect(engine.startMusic).toHaveBeenLastCalledWith('steady')
  })

  it('leaves the music alone for the rating question and the same mood again', async () => {
    const user = userEvent.setup()
    calmPlan(sound())
    await press(user, 'Skip exercise')
    await press(user, 'Skip exercise')
    engine.startMusic.mockClear()
    engine.stopMusic.mockClear()
    await press(user, 'Done')
    expect(screen.getByRole('button', { name: /Just right/ })).toBeInTheDocument()
    expect(engine.startMusic).not.toHaveBeenCalled()
    await press(user, /Just right/)
    // The second glute bridge: still Steady.
    expect(engine.startMusic).not.toHaveBeenCalled()
    expect(engine.stopMusic).not.toHaveBeenCalled()
  })

  it('comes back in the new mood after a skip while paused, and follows Back', async () => {
    const user = userEvent.setup()
    calmPlan(sound())
    await press(user, 'Skip exercise')
    await press(user, 'Skip exercise')
    await press(user, 'Pause')
    engine.startMusic.mockClear()
    await press(user, 'Previous exercise')
    expect(engine.startMusic).toHaveBeenLastCalledWith('upbeat')
    await press(user, 'Previous exercise')
    expect(engine.startMusic).toHaveBeenLastCalledWith('calm')
  })

  it('starts in the mood of the exercise on screen when turned on mid-session', async () => {
    const user = userEvent.setup()
    const update = calmPlan(sound('exercise', false))
    await press(user, 'Skip exercise')
    expect(engine.startMusic).not.toHaveBeenCalled()
    update(sound())
    expect(engine.startMusic).toHaveBeenCalledExactlyOnceWith('upbeat')
  })

  it('keeps the session mood throughout when chosen, also if it arrives late', async () => {
    const user = userEvent.setup()
    const update = calmPlan(sound())
    await press(user, 'Skip exercise')
    update(sound('session'))
    expect(engine.startMusic).toHaveBeenLastCalledWith('calm')
    engine.startMusic.mockClear()
    engine.stopMusic.mockClear()
    await press(user, 'Skip exercise')
    expect(engine.startMusic).not.toHaveBeenCalled()
    expect(engine.stopMusic).not.toHaveBeenCalled()
  })
})
