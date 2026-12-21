import { createContext, useContext } from 'react'
import { allExercises } from '../exercises'
import type { ExerciseFields } from '../exercises/custom'
import type { Exercise } from '../exercises/types'

export interface LibraryValue {
  /** Built-in exercises, then the ones added in the app. */
  all: readonly Exercise[]
  /** False until the added exercises have loaded (or failed to): wait before planning or playing. */
  ready: boolean
  /** Changes whenever the added exercises change. */
  version: number
  /** The signed-in person, to tell their own added exercises apart. */
  uid: string
  /** Adds an exercise and returns its id. */
  add: (fields: ExerciseFields) => string
  /** Updates the given fields; `image: null` removes the photo. */
  update: (id: string, changes: Record<string, unknown>) => void
  remove: (id: string) => void
}

export const LibraryContext = createContext<LibraryValue>({
  all: allExercises,
  ready: true,
  version: 0,
  uid: '',
  add: () => '',
  update: () => {},
  remove: () => {},
})

export function useLibrary(): LibraryValue {
  return useContext(LibraryContext)
}
