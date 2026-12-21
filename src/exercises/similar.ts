// Looking an exercise up while adding one (spec 008 US4, research R11–R12): library exercises
// with a similar name, web and video search links, and starting the form from an exercise.
import type { ExerciseDraft } from './custom'
import { toDraft } from './custom'
import type { Exercise } from './types'

const IGNORED = new Set(['and', 'the', 'with', 'for'])

/** The words of a name that count for matching: lower case, 3+ letters, common words dropped. */
export function nameWords(name: string): string[] {
  return name
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3 && !IGNORED.has(w))
}

const sameWord = (a: string, b: string) => a.startsWith(b) || b.startsWith(a)

/**
 * Up to `limit` exercises whose names share words with `name` ("stretch" matches "stretches").
 * Most matched words first; then an exact name, then the larger share of the exercise's own words
 * matched, then list order (built-ins come first in the library).
 */
export function similarExercises(
  name: string,
  list: readonly Exercise[],
  limit = 3,
): Exercise[] {
  const query = nameWords(name)
  if (query.length === 0) return []
  const wanted = name.trim().toLowerCase()
  return list
    .map((e, index) => {
      const words = nameWords(e.name)
      const score = query.filter((q) => words.some((w) => sameWord(q, w))).length
      const covered = words.filter((w) => query.some((q) => sameWord(q, w))).length
      return {
        e,
        index,
        score,
        exact: e.name.toLowerCase() === wanted ? 1 : 0,
        share: words.length > 0 ? covered / words.length : 0,
      }
    })
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.exact - a.exact || b.share - a.share || a.index - b.index,
    )
    .slice(0, limit)
    .map((x) => x.e)
}

/** Web and video searches for a name; none until it has 3 letters. */
export function searchLinks(name: string): { web: string; videos: string } | null {
  const n = name.trim()
  if (n.replace(/[^\p{L}]/gu, '').length < 3) return null
  return {
    web: `https://www.google.com/search?q=${encodeURIComponent(`${n} exercise`)}`,
    videos: `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${n} exercise how to`,
    )}`,
  }
}

/**
 * The form filled from an exercise's standard version, keeping the draft's own name, photo and
 * figure request (FR-013).
 */
export function startFrom(draft: ExerciseDraft, e: Exercise): ExerciseDraft {
  const from = toDraft({ ...e, easier: undefined, harder: undefined, addedBy: undefined })
  return {
    ...from,
    breathing: from.breathing.slice(0, 200),
    steps: e.standard.steps.slice(0, 10).join('\n'),
    cues: e.standard.cues.slice(0, 5).join('\n'),
    name: draft.name,
    image: draft.image,
    figureWanted: draft.figureWanted,
  }
}

/** Whether the person has filled in more than the name (so leaving or overwriting needs a yes). */
export function hasDetails(draft: ExerciseDraft, empty: ExerciseDraft): boolean {
  const { name: _a, ...rest } = draft
  const { name: _b, ...blank } = empty
  return JSON.stringify(rest) !== JSON.stringify(blank)
}
