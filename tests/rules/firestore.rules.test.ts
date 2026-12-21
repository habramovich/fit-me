// Access matrix from specs/001-foundation-signin/contracts/firestore-access.md.
// Run with `npm run test:rules` (starts the Firestore emulator; needs Java 21).
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

let env: RulesTestEnvironment

const A = { uid: 'alice', email: 'alice@example.com' }
const B = { uid: 'bob', email: 'bob@example.com' }
const U = { uid: 'uninvited', email: 'stranger@example.com' }
const X = { uid: 'unverified', email: 'carol@example.com' }
const M = { uid: 'mixed', email: 'Mixed.Case@Example.com' }

const record = (email: string) => ({
  schemaVersion: 1,
  displayName: 'Someone',
  email,
  lastSignInAt: new Date(),
})

function as(p: { uid: string; email: string }, verified = true) {
  return env.authenticatedContext(p.uid, { email: p.email, email_verified: verified }).firestore()
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-fitme',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})

afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    for (const email of [A.email, B.email, X.email, M.email.toLowerCase()]) {
      await setDoc(doc(db, 'allowlist', email), {})
    }
    await setDoc(doc(db, 'users', A.uid), record(A.email))
    await setDoc(doc(db, 'users', B.uid), record(B.email))
  })
})

describe('invited user A', () => {
  it('1. can get own record', async () => {
    await assertSucceeds(getDoc(doc(as(A), 'users', A.uid)))
  })

  it('2. can set and update own record', async () => {
    const db = as(A)
    await assertSucceeds(setDoc(doc(db, 'users', A.uid), record(A.email), { merge: true }))
    await assertSucceeds(updateDoc(doc(db, 'users', A.uid), { displayName: 'Alice' }))
  })

  it('2b. can create own record on first sign-in', async () => {
    await env.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'users', A.uid)))
    await assertSucceeds(setDoc(doc(as(A), 'users', A.uid), record(A.email), { merge: true }))
  })

  it('3. cannot delete own record', async () => {
    await assertFails(deleteDoc(doc(as(A), 'users', A.uid)))
  })

  it("4. cannot get B's record", async () => {
    await assertFails(getDoc(doc(as(A), 'users', B.uid)))
  })

  it("5. cannot set or update B's record", async () => {
    const db = as(A)
    await assertFails(setDoc(doc(db, 'users', B.uid), record(A.email)))
    await assertFails(updateDoc(doc(db, 'users', B.uid), { displayName: 'hacked' }))
    await assertFails(setDoc(doc(db, 'users', 'brand-new-uid'), record(A.email)))
  })

  it('6. cannot list users', async () => {
    await assertFails(getDocs(collection(as(A), 'users')))
  })

  it('7. can get own allowlist entry', async () => {
    await assertSucceeds(getDoc(doc(as(A), 'allowlist', A.email)))
  })

  it("8. cannot get B's allowlist entry", async () => {
    await assertFails(getDoc(doc(as(A), 'allowlist', B.email)))
  })

  it('9. cannot list the allowlist', async () => {
    await assertFails(getDocs(collection(as(A), 'allowlist')))
  })

  it('10. cannot create, update or delete allowlist entries', async () => {
    const db = as(A)
    await assertFails(setDoc(doc(db, 'allowlist', 'friend@example.com'), {}))
    await assertFails(setDoc(doc(db, 'allowlist', A.email), { note: 'me' }))
    await assertFails(deleteDoc(doc(db, 'allowlist', A.email)))
  })
})

describe('uninvited user U', () => {
  it('11. cannot get or set own record', async () => {
    const db = as(U)
    await assertFails(getDoc(doc(db, 'users', U.uid)))
    await assertFails(setDoc(doc(db, 'users', U.uid), record(U.email)))
  })

  it('12. can get own (missing) allowlist entry', async () => {
    await assertSucceeds(getDoc(doc(as(U), 'allowlist', U.email)))
  })
})

describe('unverified user X', () => {
  it('13. cannot get or set own record even though the email is invited', async () => {
    const db = as(X, false)
    await assertFails(getDoc(doc(db, 'users', X.uid)))
    await assertFails(setDoc(doc(db, 'users', X.uid), record(X.email)))
  })
})

describe('signed-out visitor', () => {
  it('14. cannot get any record or allowlist entry', async () => {
    const db = env.unauthenticatedContext().firestore()
    await assertFails(getDoc(doc(db, 'users', A.uid)))
    await assertFails(getDoc(doc(db, 'allowlist', A.email)))
  })
})

describe('email case', () => {
  it('15. mixed-case account email matches a lowercased allowlist entry', async () => {
    const db = as(M)
    await assertSucceeds(getDoc(doc(db, 'allowlist', M.email.toLowerCase())))
    await assertSucceeds(setDoc(doc(db, 'users', M.uid), record(M.email), { merge: true }))
    await assertSucceeds(getDoc(doc(db, 'users', M.uid)))
  })
})

describe('exercise marks (002 rows 17–22)', () => {
  const mark = (m: string) => ({ mark: m, updatedAt: new Date() })

  it('17. A can set a valid mark on own record', async () => {
    await assertSucceeds(
      setDoc(doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug'), mark('favourite')),
    )
    await assertSucceeds(
      setDoc(doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug'), mark('notForMe')),
    )
  })

  it('18. A cannot set an invalid mark or extra fields', async () => {
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug'), mark('love')))
    await assertFails(
      setDoc(doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug'), {
        ...mark('favourite'),
        extra: 1,
      }),
    )
  })

  it('19. A can delete own mark', async () => {
    const ref = doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug')
    await assertSucceeds(setDoc(ref, mark('favourite')))
    await assertSucceeds(deleteDoc(ref))
  })

  it('20. A can get and list own marks', async () => {
    await assertSucceeds(getDoc(doc(as(A), 'users', A.uid, 'exerciseMarks', 'dead-bug')))
    await assertSucceeds(getDocs(collection(as(A), 'users', A.uid, 'exerciseMarks')))
  })

  it("21. A cannot read or write B's marks", async () => {
    await assertFails(getDoc(doc(as(A), 'users', B.uid, 'exerciseMarks', 'x')))
    await assertFails(getDocs(collection(as(A), 'users', B.uid, 'exerciseMarks')))
    await assertFails(setDoc(doc(as(A), 'users', B.uid, 'exerciseMarks', 'x'), mark('favourite')))
  })

  it('22. an uninvited user cannot write marks', async () => {
    await assertFails(setDoc(doc(as(U), 'users', U.uid, 'exerciseMarks', 'x'), mark('favourite')))
  })
})

describe('sessions (002 rows 23–27)', () => {
  const item = { exerciseId: 'dead-bug', version: 'standard', outcome: 'done', rating: 'right' }
  const session = (n: number) => ({
    schemaVersion: 1,
    routine: 'sample',
    startedAt: new Date(),
    endedAt: null,
    items: Array.from({ length: n }, () => item),
  })

  it('23. A can create and update own session', async () => {
    const ref = doc(as(A), 'users', A.uid, 'sessions', 's1')
    await assertSucceeds(setDoc(ref, session(0)))
    await assertSucceeds(updateDoc(ref, { items: [item, item], endedAt: new Date() }))
  })

  it('24. A cannot create a session with more than 50 items', async () => {
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'sessions', 's1'), session(51)))
  })

  it('25. A cannot delete a session', async () => {
    const ref = doc(as(A), 'users', A.uid, 'sessions', 's1')
    await assertSucceeds(setDoc(ref, session(1)))
    await assertFails(deleteDoc(ref))
  })

  it('26. A can get and list own sessions', async () => {
    await assertSucceeds(getDoc(doc(as(A), 'users', A.uid, 'sessions', 's1')))
    await assertSucceeds(getDocs(collection(as(A), 'users', A.uid, 'sessions')))
  })

  it("27. A cannot read or write B's sessions", async () => {
    await assertFails(getDoc(doc(as(A), 'users', B.uid, 'sessions', 's1')))
    await assertFails(setDoc(doc(as(A), 'users', B.uid, 'sessions', 's1'), session(0)))
  })

  it('28. other subcollections under a user are denied', async () => {
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'notes', 'x'), { a: 1 }))
    await assertFails(getDoc(doc(as(A), 'users', A.uid, 'notes', 'x')))
  })
})

describe('profile (003 rows 29–30)', () => {
  it('29. A can save a profile map on own record; B cannot', async () => {
    const profile = { schemaVersion: 1, goals: ['mobility'], techniques: { yoga: 'lots' } }
    await assertSucceeds(setDoc(doc(as(A), 'users', A.uid), { profile }, { merge: true }))
    await assertFails(setDoc(doc(as(B), 'users', A.uid), { profile }, { merge: true }))
  })

  it('30. the profile must be a map', async () => {
    await assertFails(setDoc(doc(as(A), 'users', A.uid), { profile: 'mobility' }, { merge: true }))
  })
})

describe('saved sets (004 rows 31–35)', () => {
  const item = {
    exerciseId: 'cat-cow',
    version: 'standard',
    phase: 'warmup',
    dose: { kind: 'reps', reps: 8 },
  }
  const set = (name: string, n: number) => ({
    schemaVersion: 1,
    name,
    source: 'manual',
    items: Array.from({ length: n }, () => item),
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  it('31. A can create, update, read, list and delete own sets', async () => {
    const ref = doc(as(A), 'users', A.uid, 'sets', 's1')
    await assertSucceeds(setDoc(ref, set('My calm morning', 3)))
    await assertSucceeds(updateDoc(ref, { items: [item], updatedAt: new Date() }))
    await assertSucceeds(getDoc(ref))
    await assertSucceeds(getDocs(collection(as(A), 'users', A.uid, 'sets')))
    await assertSucceeds(deleteDoc(ref))
  })

  it('32. names must be 1–60 characters', async () => {
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'sets', 's1'), set('', 1)))
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'sets', 's1'), set('x'.repeat(61), 1)))
  })

  it('33. a set holds at most 40 items', async () => {
    await assertSucceeds(setDoc(doc(as(A), 'users', A.uid, 'sets', 's1'), set('Big', 40)))
    await assertFails(setDoc(doc(as(A), 'users', A.uid, 'sets', 's2'), set('Too big', 41)))
  })

  it("34. A cannot read or write B's sets", async () => {
    await assertFails(getDocs(collection(as(A), 'users', B.uid, 'sets')))
    await assertFails(setDoc(doc(as(A), 'users', B.uid, 'sets', 's1'), set('Mine', 1)))
  })

  it('35. an uninvited user cannot create sets', async () => {
    await assertFails(setDoc(doc(as(U), 'users', U.uid, 'sets', 's1'), set('Mine', 1)))
  })
})

describe('kept plans (006 rows 36–40)', () => {
  const item = {
    exerciseId: 'cat-cow',
    version: 'standard',
    phase: 'warmup',
    dose: { kind: 'reps', reps: 8 },
    reason: 'Focus: hips',
    seconds: 60,
    passed: [],
  }
  const kept = (over: Record<string, unknown> = {}) => ({
    schemaVersion: 1,
    routine: 'calm',
    minutes: 15,
    generation: 0,
    items: [item, item, item],
    notes: [],
    shortOfTime: false,
    plannedAt: new Date(),
    viewedAt: new Date(),
    usedAt: null,
    sessionId: null,
    ...over,
  })
  const ref = (db = as(A), uid = A.uid) => doc(db, 'users', uid, 'plans', 'calm-15')

  it('36. A can create, update, read, list and delete own plans', async () => {
    await assertSucceeds(setDoc(ref(), kept()))
    await assertSucceeds(updateDoc(ref(), { items: [item], notes: ['changed'] }))
    await assertSucceeds(updateDoc(ref(), { usedAt: new Date(), sessionId: 's1' }))
    await assertSucceeds(getDoc(ref()))
    await assertSucceeds(getDocs(collection(as(A), 'users', A.uid, 'plans')))
    await assertSucceeds(deleteDoc(ref()))
  })

  it('36a. a plan may carry a known focus (013), or none as before', async () => {
    await assertSucceeds(setDoc(ref(), kept({ focus: 'core' })))
    await assertSucceeds(updateDoc(ref(), { notes: ['a note'] }))
    await assertSucceeds(setDoc(ref(), kept({ focus: 'mobility' })))
    await assertSucceeds(setDoc(ref(), kept({ focus: 'full' })))
    await assertSucceeds(setDoc(ref(), kept()))
  })

  it('36b. a plan with an unknown focus is refused', async () => {
    await assertFails(setDoc(ref(), kept({ focus: 'hips' })))
    await assertFails(setDoc(ref(), kept({ focus: 3 })))
    await assertFails(setDoc(ref(), kept({ focus: null })))
  })

  it('37. items must be a list of 1–40', async () => {
    await assertFails(setDoc(ref(), kept({ items: 'cat-cow' })))
    await assertFails(setDoc(ref(), kept({ items: [] })))
    await assertSucceeds(setDoc(ref(), kept({ items: Array.from({ length: 40 }, () => item) })))
    await assertFails(setDoc(ref(), kept({ items: Array.from({ length: 41 }, () => item) })))
  })

  it('38. routine must be known and minutes 5–90', async () => {
    await assertFails(setDoc(ref(), kept({ routine: 'marathon' })))
    await assertFails(setDoc(ref(), kept({ minutes: 4 })))
    await assertFails(setDoc(ref(), kept({ minutes: 91 })))
    await assertFails(setDoc(ref(), kept({ minutes: '15' })))
  })

  it("39. A cannot read or write B's plans", async () => {
    await assertFails(getDocs(collection(as(A), 'users', B.uid, 'plans')))
    await assertFails(getDoc(ref(as(A), B.uid)))
    await assertFails(setDoc(ref(as(A), B.uid), kept()))
  })

  it('40. an uninvited user cannot create plans', async () => {
    await assertFails(setDoc(ref(as(U), U.uid), kept()))
  })
})

describe('schedule (010 rows 41–46)', () => {
  const pilates = (over: Record<string, unknown> = {}) => ({
    schemaVersion: 1,
    kind: 'class',
    name: 'Pilates',
    type: 'strength',
    days: [2, 4],
    start: '18:00',
    minutes: 60,
    ...over,
  })
  const calm = (over: Record<string, unknown> = {}) => ({
    schemaVersion: 1,
    kind: 'home',
    routine: 'calm',
    days: [1, 2, 3, 4, 5],
    start: '07:30',
    minutes: 15,
    ...over,
  })
  const ref = (id = 'x', db = as(A), uid = A.uid) => doc(db, 'users', uid, 'schedule', id)

  it('41. A can create, update, read, list and delete own items', async () => {
    await assertSucceeds(setDoc(ref('x'), pilates()))
    await assertSucceeds(setDoc(ref('y'), calm()))
    await assertSucceeds(updateDoc(ref('x'), { start: '19:00', updatedAt: new Date() }))
    await assertSucceeds(getDoc(ref('x')))
    await assertSucceeds(getDocs(collection(as(A), 'users', A.uid, 'schedule')))
    await assertSucceeds(deleteDoc(ref('x')))
  })

  it('42. kind must be known and days a list of 1–7', async () => {
    await assertFails(setDoc(ref(), pilates({ kind: 'event' })))
    await assertFails(setDoc(ref(), pilates({ days: [] })))
    await assertFails(setDoc(ref(), pilates({ days: [1, 2, 3, 4, 5, 6, 7, 1] })))
    await assertFails(setDoc(ref(), pilates({ days: 2 })))
  })

  it('43. start must be HH:MM and minutes in range', async () => {
    await assertFails(setDoc(ref(), pilates({ start: '6pm' })))
    await assertFails(setDoc(ref(), pilates({ start: '24:00' })))
    await assertFails(setDoc(ref(), pilates({ minutes: '60' })))
    await assertFails(setDoc(ref(), pilates({ minutes: 4 })))
    await assertFails(setDoc(ref(), pilates({ minutes: 241 })))
    await assertSucceeds(setDoc(ref(), pilates({ minutes: 240 })))
    await assertFails(setDoc(ref(), calm({ minutes: 91 })))
    await assertSucceeds(setDoc(ref(), calm({ minutes: 90 })))
  })

  it('44. class name and type, home routine must be valid', async () => {
    const { name: _name, ...noName } = pilates()
    await assertFails(setDoc(ref(), noName))
    await assertFails(setDoc(ref(), pilates({ name: '' })))
    await assertFails(setDoc(ref(), pilates({ name: 'x'.repeat(41) })))
    await assertFails(setDoc(ref(), pilates({ type: 'pilates' })))
    await assertFails(setDoc(ref(), calm({ routine: 'marathon' })))
  })

  it("45. A cannot read or write B's items", async () => {
    await assertFails(getDocs(collection(as(A), 'users', B.uid, 'schedule')))
    await assertFails(getDoc(ref('x', as(A), B.uid)))
    await assertFails(setDoc(ref('x', as(A), B.uid), pilates()))
  })

  it('46. an uninvited user cannot create items', async () => {
    await assertFails(setDoc(ref('x', as(U), U.uid), pilates()))
  })
})

describe('attendance (010 rows 47–50)', () => {
  const attended = (over: Record<string, unknown> = {}) => ({
    schemaVersion: 1,
    classId: 'x',
    date: '2026-11-20',
    status: 'attended',
    minutes: 60,
    name: 'Pilates',
    type: 'strength',
    start: '18:00',
    ...over,
  })
  const ref = (db = as(A), uid = A.uid) => doc(db, 'users', uid, 'attendance', 'x_2026-11-20')

  it('47. A can create, update, read, list and delete own attendance', async () => {
    await assertSucceeds(setDoc(ref(), attended()))
    await assertSucceeds(setDoc(ref(), attended({ status: 'skipped' }), { merge: true }))
    await assertSucceeds(getDoc(ref()))
    await assertSucceeds(
      getDocs(
        query(collection(as(A), 'users', A.uid, 'attendance'), where('date', '>=', '2026-09-21')),
      ),
    )
    await assertSucceeds(deleteDoc(ref()))
  })

  it('48. status, minutes and date must be valid', async () => {
    await assertFails(setDoc(ref(), attended({ status: 'maybe' })))
    await assertFails(setDoc(ref(), attended({ minutes: 4 })))
    await assertFails(setDoc(ref(), attended({ minutes: 241 })))
    await assertFails(setDoc(ref(), attended({ date: '20 Nov' })))
  })

  it("49. A cannot read or write B's attendance", async () => {
    await assertFails(getDocs(collection(as(A), 'users', B.uid, 'attendance')))
    await assertFails(getDoc(ref(as(A), B.uid)))
    await assertFails(setDoc(ref(as(A), B.uid), attended()))
  })

  it('50. an uninvited user cannot record attendance', async () => {
    await assertFails(setDoc(ref(as(U), U.uid), attended()))
  })
})

describe('added exercises (008 rows 51–60)', () => {
  const exercise = (over: Record<string, unknown> = {}) => ({
    schemaVersion: 1,
    createdBy: A.uid,
    createdByName: 'Alice',
    createdAt: new Date(),
    updatedAt: new Date(),
    name: 'Towel calf stretch',
    technique: 'mobility',
    worksAreas: ['calves'],
    loadsAreas: [],
    equipment: ['none'],
    position: 'standing',
    level: 'beginner',
    intensity: 'gentle',
    phases: ['warmup'],
    tags: [],
    dose: { kind: 'time', seconds: 30, range: [20, 45], perSide: true },
    secondsPerRep: 4,
    steps: ['Loop a towel round your foot.', 'Pull gently.'],
    cues: ['Knee straight'],
    breathing: '',
    ...over,
  })
  const ref = (db = as(A), id = 'custom-e') => doc(db, 'customExercises', id)
  const seed = () =>
    env.withSecurityRulesDisabled((ctx) => setDoc(ref(ctx.firestore()), exercise()))

  it('51. every invited person can read and list them', async () => {
    await seed()
    for (const p of [A, B]) {
      await assertSucceeds(getDoc(ref(as(p))))
      await assertSucceeds(getDocs(collection(as(p), 'customExercises')))
    }
  })

  it('52. uninvited, unverified and signed-out people cannot', async () => {
    await seed()
    const anon = env.unauthenticatedContext().firestore()
    for (const db of [as(U), as(X, false), anon]) {
      await assertFails(getDoc(ref(db)))
      await assertFails(getDocs(collection(db, 'customExercises')))
    }
  })

  it('53. A can add a valid exercise as themselves, with or without a photo', async () => {
    await assertSucceeds(setDoc(ref(), exercise()))
    await assertSucceeds(
      setDoc(ref(as(A), 'custom-p'), exercise({ image: 'data:image/jpeg;base64,/9j/4AAQ' })),
    )
  })

  it('54. A cannot add one in B’s name', async () => {
    await assertFails(setDoc(ref(), exercise({ createdBy: B.uid })))
  })

  it('55. the shape is checked', async () => {
    const bad = [
      { extra: true },
      { technique: 'pilates' },
      { name: '' },
      { name: 'x'.repeat(61) },
      { worksAreas: [] },
      { phases: [] },
      { phases: ['afterwards'] },
      { steps: [] },
      { steps: Array.from({ length: 11 }, () => 'Step') },
      { cues: Array.from({ length: 6 }, () => 'Cue') },
      { dose: { kind: 'distance' } },
      { schemaVersion: 2 },
    ]
    for (const over of bad) await assertFails(setDoc(ref(), exercise(over)))
  })

  it('56. a photo must be a small JPEG data URL', async () => {
    const big = 'data:image/jpeg;base64,' + 'A'.repeat(200_000)
    await assertFails(setDoc(ref(), exercise({ image: big })))
    await assertFails(setDoc(ref(), exercise({ image: 'data:image/png;base64,iVBOR' })))
    await assertFails(setDoc(ref(), exercise({ image: 'https://example.com/x.jpg' })))
  })

  it('57. A can change and delete their own exercise', async () => {
    await seed()
    await assertSucceeds(updateDoc(ref(), { name: 'Calf stretch', updatedAt: new Date() }))
    await assertSucceeds(deleteDoc(ref()))
  })

  it('58. A cannot hand an exercise to someone else', async () => {
    await seed()
    await assertFails(updateDoc(ref(), { createdBy: B.uid }))
  })

  it('59. B cannot change or delete A’s exercise', async () => {
    await seed()
    await assertFails(updateDoc(ref(as(B)), { name: 'Mine now' }))
    await assertFails(setDoc(ref(as(B)), exercise({ createdBy: B.uid })))
    await assertFails(deleteDoc(ref(as(B))))
  })

  it('60. an uninvited user cannot add one', async () => {
    await assertFails(setDoc(ref(as(U)), exercise({ createdBy: U.uid })))
  })

  it('61. a drawn figure can be asked for with a boolean', async () => {
    await assertSucceeds(setDoc(ref(), exercise({ figureWanted: true })))
    await assertFails(setDoc(ref(as(A), 'custom-f'), exercise({ figureWanted: 'yes' })))
  })
})

describe('everything else', () => {
  it('16. any other collection is denied', async () => {
    const db = as(A)
    await assertFails(getDoc(doc(db, 'other', 'x')))
    await assertFails(setDoc(doc(db, 'other', 'x'), { a: 1 }))
    await assertFails(getDoc(doc(db, 'users', A.uid, 'sub', 'x')))
    await assertFails(setDoc(doc(db, 'users', A.uid, 'sub', 'x'), { a: 1 }))
  })
})
