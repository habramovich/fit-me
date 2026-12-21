// Plays a saved set once the sets have loaded (spec 004 FR-007).
import { useLibrary } from '../app/libraryContext'
import { useSets } from '../app/setsContext'
import { getExercise } from '../exercises'
import type { AskRating } from '../profile/types'
import { PlayerScreen } from './PlayerScreen'

export function SetPlayer({
  id,
  uid,
  askRating,
}: {
  id: string
  uid: string
  askRating: AskRating
}) {
  const { sets } = useSets()
  const { ready } = useLibrary()
  // Wait for added exercises too, or they would look removed and be skipped (spec 008 R3).
  if (sets === null || !ready) {
    return (
      <main className="screen">
        <p className="muted">Loading your set…</p>
      </main>
    )
  }
  const set = sets.find((s) => s.id === id)
  // Exercises no longer in the library are skipped.
  const items = (set?.items ?? [])
    .filter((i) => getExercise(i.exerciseId))
    .map((i) => ({ exerciseId: i.exerciseId, version: i.version, dose: i.dose }))
  return <PlayerScreen routine={`set:${id}`} setItems={items} uid={uid} askRating={askRating} />
}
