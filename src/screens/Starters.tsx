// Starter sets (spec 013 US2): ready-made sets to add to the person's own.
import { href, navigate } from '../app/router'
import { useSets } from '../app/setsContext'
import { getExercise } from '../exercises'
import { BODY_AREA_LABEL } from '../exercises/types'
import type { Profile } from '../profile/types'
import { PHASE_ORDER } from '../sets/edit'
import { setMinutes } from '../sets/minutes'
import { PHASE_LABEL } from '../sets/freshen'
import { STARTER_SETS, avoidedAreas, missingKettlebell, type StarterSet } from '../sets/starters'

export function Starters({ profile }: { profile: Profile | null }) {
  const { create } = useSets()

  const add = (s: StarterSet) => {
    // A copy: the items are cloned so editing the person's set never changes the starter.
    const items = s.items.map((i) => ({ ...i, dose: { ...i.dose } }))
    const id = create(s.name, items, `starter:${s.id}`)
    navigate({ name: 'set', id })
  }

  return (
    <main className="screen">
      <a href={href({ name: 'today' })} className="back-link">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Today
      </a>
      <header className="stack-sm">
        <h1>Starter sets</h1>
        <p className="muted">
          Ready-made sets to start from. Add one to your sets, then change it however you like.
        </p>
      </header>
      <ul className="set-cards starter-list">
        {STARTER_SETS.map((s) => {
          const avoided = profile ? avoidedAreas(s, profile) : []
          return (
            <li key={s.id}>
              <section className="card stack-sm starter" aria-labelledby={`starter-${s.id}`}>
                <div className="row-between">
                  <h2 id={`starter-${s.id}`}>{s.name}</h2>
                  <span className="muted small">about {setMinutes(s.items)} min</span>
                </div>
                <p className="muted">{s.blurb}</p>
                {profile && missingKettlebell(s, profile) && (
                  <p className="small starter__note">Needs: kettlebell</p>
                )}
                {avoided.length > 0 && (
                  <p className="small starter__note">
                    Includes exercises that load your{' '}
                    {avoided.map((a) => BODY_AREA_LABEL[a]).join(' and ')}
                  </p>
                )}
                <dl className="starter__parts">
                  {PHASE_ORDER.map((phase) => (
                    <div key={phase}>
                      <dt className="small">{PHASE_LABEL[phase]}</dt>
                      <dd className="small muted">
                        {s.items
                          .filter((i) => i.phase === phase)
                          .map((i) => getExercise(i.exerciseId)!.name)
                          .join(', ')}
                      </dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="btn btn--primary" onClick={() => add(s)}>
                  Add to my sets
                </button>
              </section>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
