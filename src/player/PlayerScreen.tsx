import { useEffect, useRef, useState } from 'react'
import { useMarks } from '../app/marksContext'
import type { PlanParams } from '../app/router'
import {
  EXERCISE_EQUIPMENT_LABEL,
  cautionOf,
  gearLine,
  equipmentOf,
  formatRange,
  getExercise,
  paceOf,
} from '../exercises'
import type { PlayerEvent, PlayItem } from './machine'
import { estimateMinutes, sampleRoutine, singleRoutine } from '../exercises/sample'
import type { Dose, Phase, VersionKey } from '../exercises/types'
import type { AskRating, HomeEquipment } from '../profile/types'
import { Figure } from '../figure/Figure'
import { PoseStripIfShown, PosesToggle } from '../figure/PoseStrip'
import { usePosesPref } from '../figure/poses'
import { PaceTag, TechniqueTag } from '../screens/parts'
import { setAudioWanted, unlockAudio } from '../sound/engine'
import { exerciseMood, moodFor } from '../sound/mood'
import { useSoundPrefs } from '../sound/prefs'
import { isFirstTime, positionOf, summary } from './machine'
import { usePlayer } from './usePlayer'
import { useSessionSound } from './useSessionSound'
import './player.css'

const PHASE_LABEL: Record<Phase, string> = {
  warmup: 'Warm-up',
  main: 'Main',
  cooldown: 'Cool-down',
}

/** The whole amount of a rep exercise, e.g. "reps per side · 2 sets" (014). */
function amountLine(dose: Dose): string {
  if (dose.kind !== 'reps') return ''
  // Rounds are counted instead of reps, not as well as them (018).
  const counted =
    dose.repsNote === 'rounds' ? 'rounds' : `reps${dose.repsNote ? ` ${dose.repsNote}` : ''}`
  return [`${counted}${dose.perSide ? ' per side' : ''}`, dose.sets > 1 ? `${dose.sets} sets` : '']
    .filter(Boolean)
    .join(' · ')
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function PlayerScreen({
  routine,
  version,
  plan,
  setItems,
  planId,
  uid,
  askRating = 'new',
  equipment = [],
}: {
  routine: string
  version?: string
  plan?: PlanParams
  /** The items to play, for a saved set (`set:<id>`) or a kept plan (`plan`). */
  setItems?: PlayItem[]
  /** The kept plan being played, marked used on the first exercise done (spec 006 FR-004). */
  planId?: string
  uid: string
  /** Ask how it went after new exercises only (default) or after every one (014). */
  askRating?: AskRating
  /** The home equipment from the profile, for the With blocks / With a strap line (017). */
  equipment?: HomeEquipment[]
}) {
  const { marks, setMark } = useMarks()
  /** "… won't be suggested again", shown for a few seconds after Skip next time. */
  const [notice, setNotice] = useState<string | null>(null)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])
  // The routine is fixed when the player opens; later changes (marks, history) don't change it.
  const [items] = useState<PlayItem[]>(() => {
    if (routine.startsWith('set:') || routine === 'plan') return setItems ?? []
    if (routine.startsWith('single:'))
      return singleRoutine(routine.slice(7), (version as VersionKey) ?? 'standard')
    return sampleRoutine(marks)
  })
  const sessionRoutine = routine === 'plan' && plan ? `plan:${plan.routine}` : routine

  const { state, dispatch, wakeLock } = usePlayer(items, sessionRoutine, uid, askRating, planId)
  // Music (009, 023): the mood of the exercise on screen, or one for the whole session, fixed when
  // the player opens. The choice is read each time, as the profile may load after that.
  const [sessionMood] = useState(() => moodFor(sessionRoutine, items))
  const { music, setMusic, musicFollows } = useSoundPrefs()
  const mood =
    musicFollows === 'session' ? sessionMood : exerciseMood(state.items[state.index]?.exerciseId)
  const poses = usePosesPref()
  const sound = useSessionSound(state, mood)

  if (items.length === 0) {
    return (
      <main className="screen">
        <p>There’s nothing to play.</p>
        <a href="#/today">Back to Today</a>
      </main>
    )
  }

  if (state.phase === 'finished') {
    const s = summary(state)
    return (
      <main className="player player--done">
        <div className="done-badge" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
        <h1>Session done</h1>
        <p className="muted">
          {s.minutes} min · {s.done} done · {s.skipped} skipped · {s.rated} rated
        </p>
        {notice && <p className="small">{notice}</p>}
        <p className="muted small">Ratings are saved; you’ll see them in Progress.</p>
        <a className="btn btn--primary btn--big" href="#/today">
          Done
        </a>
      </main>
    )
  }

  const item = state.items[state.index]
  const exercise = getExercise(item.exerciseId)!
  const v = exercise[item.version] ?? exercise.standard
  const dose = item.dose
  const isTime = dose.kind === 'time'
  // A timed two-position exercise (021): the figure stays in the position the clock is in.
  const position = positionOf(state)
  const switchAt =
    dose.kind === 'time' && dose.switchAt !== undefined
      ? `switch at ${clock(dose.seconds - dose.switchAt)}`
      : null
  const pace = switchAt ? 'hold' : paceOf(exercise, v)

  const ready = state.phase === 'ready'
  const countdown = state.phase === 'countdown'
  // On the ready view the clock shows its full time; during the 3-2-1 it shows the count (014).
  const big = countdown
    ? String(state.remaining)
    : isTime
      ? clock(ready ? dose.seconds : state.remaining)
      : String(dose.reps)
  const sideOf = isTime && dose.perSide ? `side ${state.side} of 2` : ''
  const where = position === 2 ? 'second position' : switchAt
  const detail = countdown
    ? 'Get ready'
    : isTime
      ? ready
        ? switchAt
          ? [switchAt, dose.perSide ? 'per side' : ''].filter(Boolean).join(' · ')
          : dose.perSide
            ? 'per side'
            : 'total'
        : (where && state.phase === 'doing'
            ? [where, sideOf]
            : [dose.perSide ? 'per side' : 'remaining', sideOf]
          )
            .filter(Boolean)
            .join(' · ')
      : amountLine(dose)
  const needed = equipmentOf(exercise, v).filter((q) => q !== 'none')
  const equipmentText = needed.length
    ? `Needs: ${needed.map((q) => EXERCISE_EQUIPMENT_LABEL[q]).join(', ')}`
    : EXERCISE_EQUIPMENT_LABEL.none
  const main: { label: string; event: PlayerEvent | null } = ready
    ? { label: 'Start', event: { type: 'start' } }
    : countdown
      ? { label: 'Starting…', event: null }
      : isTime
        ? { label: 'Finish early', event: { type: 'finishEarly' } }
        : { label: 'Done', event: { type: 'done' } }

  return (
    <main
      className={poses.show ? 'player player--poses' : 'player'}
      onPointerDown={sound.needsTap ? sound.retry : undefined}
    >
      <div className="player__top">
        <a href="#/today" className="icon-btn" aria-label="End session">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </a>
        <div className="player__progress">
          <div className="segments" aria-hidden="true">
            {state.items.map((_, i) => (
              <span
                key={i}
                className={
                  i < state.index ? 'seg seg--done' : i === state.index ? 'seg seg--now' : 'seg'
                }
              />
            ))}
          </div>
          <span className="muted small">
            {state.index + 1} of {state.items.length} · {PHASE_LABEL[exercise.phases[0]]}
            {state.items.length > 1 && ` · about ${estimateMinutes(state.items)} min`}
          </span>
        </div>
        <PosesToggle icon />
        <button
          type="button"
          className={music ? 'icon-btn music-btn music-btn--on' : 'icon-btn music-btn'}
          aria-label="Music"
          aria-pressed={music}
          title={music ? 'Music on' : 'Music off'}
          onClick={() => {
            // Start audio inside the tap itself, as some browsers require.
            if (!music) {
              setAudioWanted(true)
              unlockAudio()
            }
            setMusic(!music)
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 18V5l11-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="17" cy="16" r="3" />
            {!music && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>

      <div className="player__body">
        <div className="card player__figure">
          <Figure
            key={`${state.index}-${state.side}`}
            spec={v.figure}
            breathing={v.breathing}
            playing={!state.paused && (state.phase === 'doing' || ready)}
            pace={pace}
            secondsPerRep={v.secondsPerRep}
            stay={position === null ? undefined : position === 1 ? 0 : 1}
          />
          <PoseStripIfShown spec={v.figure} compact />
        </div>

        <div className="player__info">
          <div className="player__title">
            <div className="stack-sm">
              {ready && <p className="player__eyebrow">Ready to start?</p>}
              <h1>{exercise.name}</h1>
            </div>
            <div className="player__count" aria-live="polite">
              <div className="player__big">{big}</div>
              <div className="muted small">{detail}</div>
            </div>
          </div>
          {/* One line for messages that never show together: what the exercise needs on the ready
              view, the technique and pace while it runs, "Paused" while paused. It keeps its
              line, so nothing moves (011, 014). */}
          <div className="player__status">
            <p className="small" aria-hidden={!ready} data-shown={ready}>
              {equipmentText}
            </p>
            <div className="row-wrap" data-shown={!ready && !state.paused}>
              <TechniqueTag technique={exercise.technique} />
              <PaceTag pace={pace} />
            </div>
            <p className="paused-note" aria-hidden={!state.paused} data-shown={state.paused}>
              Paused
            </p>
          </div>
          {/* Keyed by the exercise: each one starts with How to closed (014), or open with the Take
              care note on top when the person has never done it (016). Whether it is new is known
              once the history has arrived (null until then). */}
          <HowTo
            key={state.index}
            caution={cautionOf(exercise, v)}
            gear={gearLine(v, equipment)}
            openFirst={state.known === null ? null : isFirstTime(state)}
            cues={v.cues}
            range={formatRange(dose)}
            hold={switchAt !== null}
          >
            {/* On a timed exercise's ready view, and all through a rep exercise, which has no
                ready view (015). */}
            {(ready || (!isTime && state.phase === 'doing')) && (
              <button
                type="button"
                className="btn btn--link"
                onClick={() => {
                  setMark(exercise.id, 'notForMe')
                  setNotice(
                    `${exercise.name} won’t be suggested again. Undo from its page in the Library.`,
                  )
                  dispatch({ type: 'skip' })
                }}
              >
                Not for me
              </button>
            )}
          </HowTo>
          {sound.needsTap && (
            <button type="button" className="btn btn--outline" onClick={sound.retry}>
              Tap to start sound
            </button>
          )}
          {(wakeLock === 'unsupported' || wakeLock === 'refused') && (
            <p className="muted small">
              Your screen may dim during the session. A longer screen timeout helps.
            </p>
          )}

          <div className="player__controls">
            <div className="player__row">
              <button
                type="button"
                className="round-btn"
                aria-label="Previous exercise"
                onClick={() => dispatch({ type: 'back' })}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 6l-8 6 8 6V6zM6 6v12" />
                </svg>
              </button>
              <button
                type="button"
                className="round-btn round-btn--main"
                aria-label={state.paused ? 'Resume' : 'Pause'}
                // Nothing runs on the ready view: the button keeps its place but can't be used.
                style={ready ? { visibility: 'hidden' } : undefined}
                disabled={ready}
                onClick={() => dispatch({ type: state.paused ? 'resume' : 'pause' })}
              >
                {state.paused ? (
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="filled"
                  >
                    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
                  </svg>
                ) : (
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="filled"
                  >
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="round-btn"
                aria-label="Skip exercise"
                onClick={() => dispatch({ type: 'skip' })}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l8 6-8 6V6zM18 6v12" />
                </svg>
              </button>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--big"
              disabled={main.event === null}
              onClick={() => main.event && dispatch(main.event)}
            >
              {main.label}
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="card notice notice--row player__toast" role="status">
          <span className="small">{notice}</span>
          <button type="button" className="btn btn--link" onClick={() => setNotice(null)}>
            OK
          </button>
        </div>
      )}

      {state.phase === 'switchSide' && (
        <Sheet title="Switch sides">
          <p className="muted">Starting the other side in {state.remaining} s.</p>
          <button
            type="button"
            className="btn btn--primary btn--big"
            onClick={() => dispatch({ type: 'continueSide' })}
          >
            Start other side now
          </button>
        </Sheet>
      )}

      {state.phase === 'rating' && (
        <Sheet title={`How was ${exercise.name}?`}>
          <button
            type="button"
            className="rate-btn"
            onClick={() => dispatch({ type: 'rate', rating: 'easy' })}
          >
            <strong>Too easy</strong>
          </button>
          <button
            type="button"
            className="rate-btn rate-btn--mid"
            onClick={() => dispatch({ type: 'rate', rating: 'right' })}
          >
            <strong>Just right</strong>
          </button>
          <button
            type="button"
            className="rate-btn"
            onClick={() => dispatch({ type: 'rate', rating: 'hard' })}
          >
            <strong>Too hard</strong>
          </button>
          <button
            type="button"
            className="rate-btn rate-btn--skip"
            onClick={() => {
              setMark(exercise.id, 'notForMe')
              setNotice(
                `${exercise.name} won’t be suggested again. Undo from its page in the Library.`,
              )
              dispatch({ type: 'rate', rating: null })
            }}
          >
            <strong>Skip next time</strong>
            <span className="muted small">Not for me: won’t be suggested again</span>
          </button>
        </Sheet>
      )}
    </main>
  )
}

/**
 * The "How to" toggle with the Take care note, gear line, cues and range it opens; `children` sit beside the
 * toggle. `openFirst`: open by itself for an exercise done for the first time (016); `null` while
 * that isn't known yet. It is decided once, without remounting, so a tap is never lost.
 */
function HowTo({
  caution,
  gear,
  openFirst,
  cues,
  range,
  hold,
  children,
}: {
  caution: string
  gear: ReturnType<typeof gearLine>
  openFirst: boolean | null
  cues: string[]
  range: string
  /** Held in each position instead of counted (021). */
  hold: boolean
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(openFirst === true)
  const [decided, setDecided] = useState(openFirst !== null)
  if (!decided && openFirst !== null) {
    setDecided(true)
    if (openFirst) setOpen(true)
  }
  return (
    <>
      <div className="player__tools">
        <button
          type="button"
          className="btn btn--link player__howto-btn"
          aria-expanded={open}
          aria-controls="how-to"
          onClick={() => setOpen((o) => !o)}
        >
          How to
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" data-open={open}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        {children}
      </div>
      {open && (
        <div id="how-to" className="player__howto">
          <p className="take-care small">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5.5M12 16.5v.01" />
            </svg>
            <span>
              <strong>Take care: </strong>
              {caution}
            </span>
          </p>
          {gear && (
            <p className="gear-line small">
              <strong>{gear.label}: </strong>
              {gear.text}
            </p>
          )}
          <p className="muted small">{range}</p>
          {hold && <p className="small">Hold each position instead of counting.</p>}
          <ul className="cues">
            {cues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function Sheet({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector('button')?.focus()
  }, [title])
  return (
    <div className="sheet-backdrop">
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}
