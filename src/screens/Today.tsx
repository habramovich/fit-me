import { useState } from 'react'
import { href, navigate } from '../app/router'
import { usePlans } from '../app/plansContext'
import { useSchedule } from '../app/scheduleContext'
import { useSets } from '../app/setsContext'
import { FOCUS_LABEL, FOCUS_ORDER, FOCUS_WORD, type Focus } from '../exercises/focus'
import { POSITION_LABEL, POSITION_WORD, type PositionChoice } from '../exercises/position'
import { setMinutes } from '../sets/minutes'
import { plannedLabel } from '../planner/history'
import { offeredPositions, ROUTINES, ROUTINE_ORDER, routineForTime } from '../planner/routines'
import type { Profile, RoutineId } from '../profile/types'
import { useTodaySchedule, type TodaySchedule as TodayData } from '../schedule/useToday'
import { attendanceFor } from '../schedule/week'
import { AttendanceControls, ScheduleRow } from './scheduleParts'
import '../schedule/schedule.css'

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const MINUTES = [5, 10, 15, 20, 30, 45]

export function Today({ name, profile }: { name: string; profile: Profile }) {
  const today = useTodaySchedule()
  const { now, choice } = today
  // The person's own pick wins; otherwise today's planned session, else the time of day (R5).
  const [pick, setPick] = useState<{
    routine?: RoutineId
    minutes?: number
    focus?: Focus
    position?: PositionChoice
  }>({})
  const routine = pick.routine ?? choice?.routine ?? routineForTime(now)
  const minutes =
    pick.minutes ??
    (choice && routine === choice.routine ? choice.minutes : profile.routineMinutes[routine])
  const { sets, create } = useSets()
  const { latestUnused: kept, dismiss } = usePlans()

  // A focus (013) is the person's own pick; it survives changing the session type or the time. Cardio
  // has no focus: it neither shows the choice nor sends one.
  const focus: Focus = routine === 'cardio' ? 'full' : (pick.focus ?? 'full')
  // A position (019) is remembered too; where it can't work it shows as Any position.
  const positions = offeredPositions(routine, profile.equipment)
  const position =
    pick.position && positions.includes(pick.position) ? pick.position : ('any' as const)
  const planParams = {
    routine,
    minutes,
    ...(focus === 'full' ? {} : { focus }),
    ...(position === 'any' ? {} : { position }),
  }
  const pickRoutine = (id: RoutineId) =>
    setPick((p) => ({ routine: id, focus: p.focus, position: p.position }))
  const setChosenMinutes = (m: number) => setPick((p) => ({ ...p, routine, minutes: m }))
  const setFocus = (f: Focus) => setPick((p) => ({ ...p, focus: f }))
  const setPosition = (at: PositionChoice) => setPick((p) => ({ ...p, position: at }))
  const minuteOptions = [...new Set([...MINUTES, minutes])].sort((a, b) => a - b)

  return (
    <main className="screen">
      <header className="screen__head">
        <p className="muted">{dateFormat.format(now)}</p>
        <h1>Hi, {name}</h1>
      </header>

      {profile.goals.length === 0 && (
        <a className="card notice" href={href({ name: 'setup', step: 1 })}>
          <strong>Finish your profile</strong>
          <span className="muted small">So sessions fit your goals and focus areas.</span>
        </a>
      )}

      {kept && (
        <section className="card stack-sm kept-plan" aria-labelledby="kept-h">
          <h2 id="kept-h">Your planned session</h2>
          <p>
            {ROUTINES[kept.routine].name}
            {kept.focus !== 'full' && ` · ${FOCUS_LABEL[kept.focus]}`}
            {kept.position !== 'any' && ` · ${POSITION_LABEL[kept.position]}`} · {kept.minutes} min
            {plannedLabel(kept.plannedAt, now) && (
              <span className="muted small"> · {plannedLabel(kept.plannedAt, now)}</span>
            )}
          </p>
          {kept.notes.map((n) => (
            <p key={n} className="muted small">
              {n}
            </p>
          ))}
          <div className="row-wrap">
            <a
              className="btn btn--primary"
              href={href({
                name: 'player',
                routine: 'plan',
                plan: keptParams(kept),
              })}
            >
              Start
            </a>
            <a className="btn btn--outline" href={href({ name: 'plan', plan: keptParams(kept) })}>
              Review
            </a>
            <button
              type="button"
              className="btn btn--link"
              onClick={() => {
                if (window.confirm('Remove this planned session?')) dismiss(kept.id)
              }}
            >
              Remove
            </button>
          </div>
        </section>
      )}

      {today.entries.length > 0 && <TodaySchedule today={today} />}

      {sets && sets.length > 0 && (
        <section className="stack-sm" aria-labelledby="sets-h">
          <h2 id="sets-h">Your sets</h2>
          <ul className="set-cards">
            {sets.map((s) => (
              <li key={s.id}>
                <a className="set-card" href={href({ name: 'set', id: s.id })}>
                  <span className="set-card__name">{s.name}</span>
                  <span className="muted small">
                    {s.items.length} exercises · about {setMinutes(s.items)} min
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="stack" aria-labelledby="routine-h">
        <h2 id="routine-h">What kind of session?</h2>
        <div className="routine-grid" role="group" aria-label="Routine">
          {ROUTINE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={routine === id ? 'routine routine--on' : 'routine'}
              aria-pressed={routine === id}
              onClick={() => pickRoutine(id)}
            >
              <span className="routine__name">{ROUTINES[id].name}</span>
              <span className="routine__hint">{ROUTINES[id].hint}</span>
            </button>
          ))}
        </div>
      </section>

      {routine !== 'cardio' && (
        <section className="stack" aria-labelledby="focus-h">
          <h2 id="focus-h">Focus</h2>
          <div className="chips" role="group" aria-label="Focus">
            {FOCUS_ORDER.map((f) => (
              <button
                key={f}
                type="button"
                className={focus === f ? 'chip chip--on' : 'chip'}
                aria-pressed={focus === f}
                onClick={() => setFocus(f)}
              >
                {FOCUS_LABEL[f]}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="stack" aria-labelledby="position-h">
        <h2 id="position-h">Position</h2>
        <div className="chips" role="group" aria-label="Position">
          {positions.map((at) => (
            <button
              key={at}
              type="button"
              className={position === at ? 'chip chip--on' : 'chip'}
              aria-pressed={position === at}
              onClick={() => setPosition(at)}
            >
              {POSITION_LABEL[at]}
            </button>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="time-h">
        <h2 id="time-h">How much time do you have?</h2>
        <div className="chips" role="group" aria-label="Minutes">
          {minuteOptions.map((m) => (
            <button
              key={m}
              type="button"
              className={minutes === m ? 'chip chip--on' : 'chip'}
              aria-pressed={minutes === m}
              onClick={() => setChosenMinutes(m)}
            >
              {m} min
            </button>
          ))}
        </div>
      </section>

      <a className="btn btn--primary btn--big" href={href({ name: 'plan', plan: planParams })}>
        Plan my {minutes}-minute {ROUTINES[routine].name.toLowerCase()}
        {focus !== 'full' && ` for ${FOCUS_WORD[focus]}`}
        {position !== 'any' && `, ${POSITION_WORD[position]}`}
      </a>
      <a className="btn btn--link" href={href({ name: 'player', routine: 'sample' })}>
        Or play your eight favourites
      </a>
      <a className="btn btn--link" href={href({ name: 'starters' })}>
        Starter sets
      </a>
      <button
        type="button"
        className="btn btn--link"
        onClick={() => {
          const id = create('My set', [], 'manual')
          navigate({ name: 'set', id })
        }}
      >
        Build a set from scratch
      </button>
    </main>
  )
}

/** The route parameters of a kept plan, with its focus and position when it has them. */
function keptParams(p: {
  routine: RoutineId
  minutes: number
  focus: Focus
  position: PositionChoice
}) {
  return {
    routine: p.routine,
    minutes: p.minutes,
    ...(p.focus === 'full' ? {} : { focus: p.focus }),
    ...(p.position === 'any' ? {} : { position: p.position }),
  }
}

function TodaySchedule({ today }: { today: TodayData }) {
  const { attendance, setAttendance, clearAttendance } = useSchedule()
  return (
    <section className="card stack-sm today-sched" aria-labelledby="sched-h">
      <div className="row-between">
        <h2 id="sched-h">Today’s schedule</h2>
        <a className="btn btn--link" href={href({ name: 'schedule' })}>
          See the week
        </a>
      </div>
      <ul className="sched-list">
        {today.entries.map((e) => {
          const { item, dateKey } = e.occurrence
          if (item.kind === 'home') {
            return (
              <ScheduleRow
                key={item.id}
                entry={e}
                to={href({ name: 'plan', plan: { routine: item.routine, minutes: item.minutes } })}
              />
            )
          }
          const record = attendanceFor(item, dateKey, attendance ?? [])
          return (
            <ScheduleRow key={item.id} entry={e} to={href({ name: 'scheduleItem', id: item.id })}>
              <AttendanceControls
                item={item}
                date={dateKey}
                record={record}
                onSet={(status, m) => setAttendance(item, dateKey, status, m)}
                onClear={() => record && clearAttendance(record.id)}
              />
            </ScheduleRow>
          )
        })}
      </ul>
    </section>
  )
}
