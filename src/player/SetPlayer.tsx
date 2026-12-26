// Plays a saved set once the sets have loaded (spec 004 FR-007).
import { useSets } from '../app/setsContext'
import { getExercise } from '../exercises'
import type { AskRating, HomeEquipment } from '../profile/types'
import { doseOf } from '../sets/timed'
import { PlayerScreen } from './PlayerScreen'

export function SetPlayer({
  id,
  uid,
  askRating,
  equipment,
}: {
  id: string
  uid: string
  askRating: AskRating
  equipment: HomeEquipment[]
}) {
  const { sets } = useSets()
  if (sets === null) {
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
    .map((i) => ({
      exerciseId: i.exerciseId,
      version: i.version,
      dose: doseOf(i, getExercise(i.exerciseId)),
    }))
  return (
    <PlayerScreen
      routine={`set:${id}`}
      setItems={items}
      uid={uid}
      askRating={askRating}
      equipment={equipment}
    />
  )
}
