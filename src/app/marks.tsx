import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { setMark as saveMark, watchMarks, type Mark, type Marks } from '../data/repo/marks'
import { byCanonicalId, canonicalId } from '../exercises'
import { MarksContext } from './marksContext'

export function MarksProvider({ uid, children }: { uid: string; children: ReactNode }) {
  /** As stored: may still hold the id of an added exercise a built-in has replaced (008 R13). */
  const [stored, setStored] = useState<Marks>({})
  const [loaded, setLoaded] = useState(false)

  useEffect(
    () =>
      watchMarks(
        uid,
        (m) => {
          setStored(m)
          setLoaded(true)
        },
        () => setLoaded(true),
      ),
    [uid],
  )

  const setMark = (exerciseId: string, mark: Mark | null) => {
    // A mark under an old id would otherwise come back when this one is cleared.
    const old = Object.keys(stored).filter((k) => k !== exerciseId && canonicalId(k) === exerciseId)
    // Optimistic: the snapshot listener confirms (or reverts) shortly after.
    setStored((m) => {
      const next = { ...m }
      for (const k of old) delete next[k]
      if (mark === null) delete next[exerciseId]
      else next[exerciseId] = mark
      return next
    })
    for (const k of old) void saveMark(uid, k, null).catch(() => {})
    void saveMark(uid, exerciseId, mark).catch(() => {})
  }

  // Same object while the stored marks are unchanged, so plans and suggestions don't redo work.
  const marks = useMemo(() => byCanonicalId(stored), [stored])
  return (
    <MarksContext.Provider value={{ marks, loaded, setMark }}>{children}</MarksContext.Provider>
  )
}
