// Exercises added in the app (spec 008): the one shared collection. Every invited person reads
// it; the rules let only the creator change or delete an exercise.
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../../firebase'
import { CUSTOM_SCHEMA_VERSION, fromDoc, type ExerciseFields } from '../../exercises/custom'
import type { Exercise } from '../../exercises/types'

const COLLECTION = 'customExercises'

/** Subscribes to every added exercise, by name. Unreadable documents are left out. */
export function watchCustomExercises(
  onData: (exercises: Exercise[]) => void,
  onError: (err: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, COLLECTION),
    (snap) => {
      const list = snap.docs
        .map((d) => fromDoc(d.id, d.data()))
        .filter((e): e is Exercise => e !== null)
      list.sort((a, b) => a.name.localeCompare(b.name))
      onData(list)
    },
    onError,
  )
}

/** A new id that can't clash with a built-in one. */
export function newCustomExerciseId(): string {
  return `custom-${doc(collection(db, COLLECTION)).id}`
}

/** Adds an exercise. Not awaited: offline writes queue (the form checks what the rules check). */
export function createCustomExercise(
  id: string,
  createdBy: string,
  createdByName: string,
  fields: ExerciseFields,
): void {
  void setDoc(doc(db, COLLECTION, id), {
    schemaVersion: CUSTOM_SCHEMA_VERSION,
    createdBy,
    createdByName,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...fields,
  }).catch(() => {})
}

/** Updates only the changed fields; `image: null` removes the photo. */
export function updateCustomExercise(id: string, changes: Record<string, unknown>): void {
  const data: Record<string, unknown> = { updatedAt: serverTimestamp() }
  for (const [k, v] of Object.entries(changes)) data[k] = v === null ? deleteField() : v
  void updateDoc(doc(db, COLLECTION, id), data).catch(() => {})
}

export function deleteCustomExercise(id: string): void {
  void deleteDoc(doc(db, COLLECTION, id)).catch(() => {})
}
