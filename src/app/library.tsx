// Keeps the exercises added in the app in step with Firestore (spec 008, research R2–R3).
import { useEffect, useState, type ReactNode } from 'react'
import {
  createCustomExercise,
  deleteCustomExercise,
  newCustomExerciseId,
  updateCustomExercise,
  watchCustomExercises,
} from '../data/repo/customExercises'
import { libraryExercises, setAddedExercises } from '../exercises'
import { CUSTOM_SCHEMA_VERSION, fieldsOf, fromDoc, type ExerciseFields } from '../exercises/custom'
import type { Exercise } from '../exercises/types'
import { LibraryContext } from './libraryContext'

export function LibraryProvider({
  uid,
  name,
  children,
}: {
  uid: string
  /** First name shown as "Added by …". */
  name: string
  children: ReactNode
}) {
  const [added, setAdded] = useState<Exercise[] | null>(null)
  const [version, setVersion] = useState(0)
  /** Built-ins then added ones; a new array only when the added exercises change. */
  const [all, setAll] = useState<readonly Exercise[]>(libraryExercises)

  const apply = (list: Exercise[]) => {
    setAddedExercises(list)
    setAdded(list)
    setAll(libraryExercises())
    setVersion((v) => v + 1)
  }

  useEffect(
    () =>
      watchCustomExercises(apply, () => {
        // Offline with an empty cache, or refused: carry on with the built-ins.
        setAdded((current) => current ?? [])
      }),
    [],
  )
  // Leave no added exercises behind when the person signs out.
  useEffect(() => () => setAddedExercises([]), [])

  const current = added ?? []
  const value = {
    all,
    ready: added !== null,
    version,
    uid,
    add: (fields: ExerciseFields) => {
      const id = newCustomExerciseId()
      createCustomExercise(id, uid, name, fields)
      // Shown at once; the snapshot listener confirms it.
      const local = fromDoc(id, {
        ...fields,
        schemaVersion: CUSTOM_SCHEMA_VERSION,
        createdBy: uid,
        createdByName: name,
      })
      if (local) apply([...current.filter((e) => e.id !== id), local])
      return id
    },
    update: (id: string, changes: Record<string, unknown>) => {
      updateCustomExercise(id, changes)
      const before = current.find((e) => e.id === id)
      if (!before) return
      const merged: Record<string, unknown> = { ...fieldsOf(before), ...changes }
      if (changes.image === null) delete merged.image
      const local = fromDoc(id, {
        ...merged,
        createdBy: before.addedBy?.uid,
        createdByName: before.addedBy?.name,
      })
      if (local) apply(current.map((e) => (e.id === id ? local : e)))
    },
    remove: (id: string) => {
      deleteCustomExercise(id)
      apply(current.filter((e) => e.id !== id))
    },
  }

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}
