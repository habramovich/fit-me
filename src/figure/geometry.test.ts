import { describe, expect, it } from 'vitest'
import type { FigureSpec, Limbs, Pose } from '../exercises/types'
import {
  arrowPaths,
  BELL_REACH,
  bellAt,
  bellAtPhase,
  blockRect,
  breathFor,
  face,
  facingFor,
  holdEntrySeconds,
  holdPhaseAt,
  interpolatePose,
  labelFor,
  limbPath,
  limbSegments,
  phaseAt,
  sideFacing,
  timingFor,
  torsoOutline,
  ringDot,
  ringPaths,
  smoothstep,
  stayPhaseAt,
  strapBehind,
  strapLines,
  transitionArrows,
  DEFAULT_TIMING,
} from './geometry'

const limbs = (x: number): Limbs => ({
  el: [x, 100],
  wr: [x, 120],
  kn: [x, 140],
  an: [x, 150],
  to: [x + 10, 150],
})
const A: Pose = { head: [50, 50], sh: [60, 60], hip: [100, 60], N: limbs(10), F: limbs(20) }
const B: Pose = {
  head: [70, 30],
  sh: [60, 60],
  hip: [100, 20],
  ctrl: [80, 10],
  N: limbs(30),
  F: limbs(40),
}

const spec2: FigureSpec = {
  view: 'side',
  keyframes: [A, B],
  arrows: [[{ p: [0, 0], q: [10, 0], bend: 4 }]],
  labels: ['Up', 'Down'],
  breath: ['out', 'in'],
  alt: 'test',
}

describe('smoothstep', () => {
  it('clamps and eases', () => {
    expect(smoothstep(-1)).toBe(0)
    expect(smoothstep(0)).toBe(0)
    expect(smoothstep(0.5)).toBe(0.5)
    expect(smoothstep(1)).toBe(1)
    expect(smoothstep(2)).toBe(1)
    expect(smoothstep(0.25)).toBeLessThan(0.25)
  })
})

describe('phaseAt', () => {
  const { hold, move } = DEFAULT_TIMING
  it('holds on keyframe 0 at the start', () => {
    expect(phaseAt(0, 2)).toEqual({ transition: 0, k: 0, moving: false })
    expect(phaseAt(hold * 0.9, 2).moving).toBe(false)
  })
  it('moves from keyframe 0 to 1 after the hold', () => {
    const p = phaseAt(hold + move / 2, 2)
    expect(p.transition).toBe(0)
    expect(p.moving).toBe(true)
    expect(p.k).toBeCloseTo(0.5)
  })
  it('then holds and moves back on transition 1', () => {
    const p = phaseAt(hold + move + hold + move / 2, 2)
    expect(p.transition).toBe(1)
    expect(p.moving).toBe(true)
  })
  it('loops', () => {
    const period = 2 * (hold + move)
    expect(phaseAt(period + 0.01, 2).transition).toBe(0)
  })
  it('handles 3 keyframes', () => {
    expect(phaseAt(2 * (hold + move) + hold + move / 2, 3).transition).toBe(2)
  })
})

describe('timing per pace (006 US2)', () => {
  const cycle = (t: { hold: number; move: number }, n: number) => n * (t.hold + t.move)

  it('slow: one cycle takes one repetition, with a short pause in each pose', () => {
    const t = timingFor('slow', 2, 4)
    expect(cycle(t, 2)).toBeCloseTo(4)
    expect(t.hold).toBeGreaterThan(0)
    expect(t.hold).toBeLessThan(t.move)
    expect(cycle(timingFor('slow', 4, 6), 4)).toBeCloseTo(6)
  })

  it('flowing: never pauses; reps follow their time, timed forms move slowly', () => {
    expect(timingFor('flowing', 2, 10)).toEqual({ hold: 0, move: 5 })
    expect(timingFor('flowing', 2).hold).toBe(0)
    expect(timingFor('flowing', 2).move).toBeGreaterThanOrEqual(2)
    expect(phaseAt(0.01, 2, timingFor('flowing', 2)).moving).toBe(true)
  })

  it('brisk: a two-pose step cycle takes at most a second', () => {
    expect(cycle(timingFor('brisk', 2), 2)).toBeLessThanOrEqual(1)
    expect(timingFor('brisk', 2).move).toBeLessThan(timingFor('slow', 2, 3).move)
  })

  it('hold: moves into the held pose, then stays there', () => {
    const t = timingFor('hold', 2)
    const entry = holdEntrySeconds(1, t)
    expect(holdPhaseAt(0, 2, 1, t)).toEqual({ transition: 0, k: 0, moving: false })
    expect(holdPhaseAt(entry / 2 + 0.3, 2, 1, t).moving).toBe(true)
    for (const s of [entry, entry + 5, entry + 60]) {
      expect(holdPhaseAt(s, 2, 1, t)).toEqual({ transition: 1, k: 0, moving: false, held: true })
    }
    // A three-pose hold goes through the middle pose to the last.
    expect(holdPhaseAt(holdEntrySeconds(2, t) + 1, 3, 2, t).transition).toBe(2)
  })
})

describe('interpolatePose', () => {
  it('returns the endpoints at k = 0 and 1', () => {
    expect(interpolatePose(A, B, 0).hip).toEqual(A.hip)
    expect(interpolatePose(A, B, 1).hip).toEqual(B.hip)
    expect(interpolatePose(A, B, 1).N.el).toEqual(B.N.el)
  })
  it('blends halfway', () => {
    const m = interpolatePose(A, B, 0.5)
    expect(m.head).toEqual([60, 40])
    expect(m.F.wr).toEqual([30, 120])
  })
  it('defaults the spine control to the straight midpoint', () => {
    expect(interpolatePose(A, B, 0).ctrl).toEqual([80, 60])
    expect(interpolatePose(A, B, 1).ctrl).toEqual([80, 10])
  })
})

describe('transitions', () => {
  it('uses the given arrows for transition 0', () => {
    expect(transitionArrows(spec2, 0)).toEqual(spec2.arrows[0])
  })
  it('reverses them for the return of a two-pose figure when not given', () => {
    expect(transitionArrows(spec2, 1)).toEqual([{ p: [10, 0], q: [0, 0], bend: -4 }])
  })
  it('gives each transition its label and breath', () => {
    expect(labelFor(spec2, 1)).toBe('Down')
    expect(breathFor(spec2, 0)).toBe('out')
    expect(breathFor({ ...spec2, breath: undefined }, 0)).toBeUndefined()
  })
})

describe('arrowPaths', () => {
  it('draws a line ending short of the tip and a head at the tip', () => {
    const { line, head } = arrowPaths({ p: [0, 0], q: [100, 0], bend: 0 })
    expect(line.startsWith('M0.0 0.0')).toBe(true)
    expect(head.startsWith('M100.0 0.0')).toBe(true)
    expect(line).toContain('93.0 0.0')
  })
})

describe('ring', () => {
  const ring = {
    center: [100, 100] as [number, number],
    rx: 30,
    ry: 10,
    start: Math.PI,
    dir: -1 as const,
  }

  it('starts at the given angle and moves a quarter turn per transition (4 keyframes)', () => {
    const at0 = ringDot(ring, 4, { transition: 0, k: 0, moving: false }).point
    expect(at0[0]).toBeCloseTo(70)
    expect(at0[1]).toBeCloseTo(100)
    const at1 = ringDot(ring, 4, { transition: 1, k: 0, moving: false })
    expect(at1.point[0]).toBeCloseTo(100)
    expect(at1.point[1]).toBeCloseTo(110) // front (bottom) of the hoop
    expect(at1.front).toBe(true)
    expect(ringDot(ring, 4, { transition: 3, k: 0, moving: false }).front).toBe(false)
  })

  it('draws the back half over the top and the front half under', () => {
    const { back, front } = ringPaths(ring)
    expect(back).toBe('M130.0 100.0 A30 10 0 0 0 70.0 100.0')
    expect(front).toBe('M70.0 100.0 A30 10 0 0 0 130.0 100.0')
  })
})

// Doodle (007)
type P = [number, number]
const joints = (el: P, wr: P, kn: P, an: P, to: P): Limbs => ({ el, wr, kn, an, to })
// Standing, knees bent forward (to the left), toes pointing left: a figure facing left.
const standing: Pose = {
  head: [97, 27],
  sh: [100, 50],
  hip: [102, 100],
  N: joints([100, 76], [98, 100], [96, 126], [100, 150], [88, 151]),
  F: joints([102, 76], [100, 100], [98, 126], [102, 150], [90, 151]),
}
const mirror = (p: Pose): Pose => {
  const m = (q: P): P => [250 - q[0], q[1]]
  const ml = (l: Limbs) => joints(m(l.el), m(l.wr), m(l.kn), m(l.an), m(l.to))
  return { head: m(p.head), sh: m(p.sh), hip: m(p.hip), N: ml(p.N), F: ml(p.F) }
}
// Lying on the back, head on the left.
const lying: Pose = {
  head: [40, 138],
  sh: [64, 137],
  hip: [122, 137],
  N: joints([90, 145], [116, 147], [150, 112], [166, 146], [182, 148]),
  F: joints([88, 143], [114, 145], [152, 112], [168, 146], [184, 148]),
}
const sideSpec = (kf: Pose, nose?: FigureSpec['nose']): FigureSpec => ({
  view: 'side',
  keyframes: [kf],
  arrows: [],
  labels: [],
  alt: '',
  nose,
})

describe('doodle facing', () => {
  it('guesses left for a standing figure facing left, and right for its mirror', () => {
    expect(sideFacing([standing])).toBe(1)
    expect(sideFacing([mirror(standing)])).toBe(-1)
  })

  it('puts the side-view eye and nose on the facing side', () => {
    const left = face(standing, 'side', 1)
    expect(left.nose![0]).toBeLessThan(standing.head[0])
    expect(left.eyes[0][0]).toBeLessThan(standing.head[0])
    expect(face(standing, 'side', -1).nose![0]).toBeGreaterThan(standing.head[0])
  })

  it('honours each nose override', () => {
    for (const [pose, nose, axis, sign] of [
      [lying, 'up', 1, -1],
      [lying, 'down', 1, 1],
      [standing, 'left', 0, -1],
      [standing, 'right', 0, 1],
    ] as const) {
      const n = face(pose, 'side', facingFor(sideSpec(pose, nose))).nose!
      expect(Math.sign(n[axis] - pose.head[axis])).toBe(sign)
    }
  })

  it('uses the guess without an override, and faces the viewer in front view', () => {
    expect(facingFor(sideSpec(standing))).toBe(sideFacing([standing]))
    expect(facingFor({ ...sideSpec(standing, 'right'), view: 'front' })).toBe(1)
  })

  it('draws two level eyes above the smile in front view (head upright)', () => {
    const f = face({ ...standing, head: [100, 27] }, 'front')
    expect(f.eyes).toHaveLength(2)
    expect(f.eyes[0][1]).toBeCloseTo(f.eyes[1][1])
    expect(f.nose).toBeUndefined()
    expect(Number(f.mouth.split(' ')[1])).toBeGreaterThan(f.eyes[0][1])
  })
})

describe('doodle outlines', () => {
  it('draws the shirt as a closed path', () => {
    const d = torsoOutline(interpolatePose(standing, standing, 0), 'side')
    expect(d.startsWith('M')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
  })

  it('draws a limb through every joint', () => {
    const d = limbPath([
      [0, 0],
      [10, 20],
      [30, 25],
    ])
    expect(d.startsWith('M0.0 0.0')).toBe(true)
    expect(d).toContain(' 10.0 20.0')
    expect(d.endsWith(' 30.0 25.0')).toBe(true)
  })
})

describe('limbSegments', () => {
  it('attaches side-view limbs at the shoulder and hip', () => {
    const segs = limbSegments(A, 'side')
    const nearThigh = segs.find((s) => s.side === 'N' && s.part === 'thigh')!
    expect([nearThigh.x1, nearThigh.y1]).toEqual(A.hip)
  })
  it('offsets front-view limbs to each side', () => {
    const segs = limbSegments(A, 'front')
    const right = segs.find((s) => s.side === 'N' && s.part === 'upperArm')!
    const left = segs.find((s) => s.side === 'F' && s.part === 'upperArm')!
    expect(right.x1).toBeLessThan(A.sh[0])
    expect(left.x1).toBeGreaterThan(A.sh[0])
  })
})

describe('bellAt (012)', () => {
  // A: near wrist (10, 120) under its elbow (10, 100); far wrist (20, 120) under its elbow (20, 100).
  it('hangs the bell below the near hand', () => {
    const { handle, body } = bellAt(A, { hand: 'N', hang: 'down' })
    expect(handle).toEqual([10, 120])
    expect(body).toEqual([10, 120 + BELL_REACH])
  })

  it('uses the far hand for F', () => {
    expect(bellAt(A, { hand: 'F', hang: 'down' }).handle).toEqual([20, 120])
  })

  it('holds a bell in both hands at the midpoint of the wrists', () => {
    const { handle, body } = bellAt(A, { hand: 'both', hang: 'down' })
    expect(handle).toEqual([15, 120])
    expect(body).toEqual([15, 120 + BELL_REACH])
  })

  it('continues along the forearm for hang "arm"', () => {
    // The forearm points down (elbow above wrist), so the bell body is straight below it.
    const down = bellAt(A, { hand: 'N', hang: 'arm' })
    expect(down.body[0]).toBeCloseTo(10)
    expect(down.body[1]).toBeCloseTo(120 + BELL_REACH)
    // A forearm pointing straight up puts the body above the wrist.
    const up: Pose = { ...A, N: { ...A.N, el: [10, 140], wr: [10, 120] } }
    const above = bellAt(up, { hand: 'N', hang: 'arm' })
    expect(above.body[0]).toBeCloseTo(10)
    expect(above.body[1]).toBeCloseTo(120 - BELL_REACH)
  })

  it('does not divide by zero when the elbow and wrist coincide', () => {
    const same: Pose = { ...A, N: { ...A.N, el: [10, 120], wr: [10, 120] } }
    const { body } = bellAt(same, { hand: 'N', hang: 'arm' })
    expect(Number.isFinite(body[0]) && Number.isFinite(body[1])).toBe(true)
  })
})

describe('bellAtPhase (016)', () => {
  const two = (bell: NonNullable<NonNullable<FigureSpec['props']>['bell']>): FigureSpec => ({
    view: 'front',
    props: { bell },
    keyframes: [A, A],
    arrows: [[], []],
    labels: ['a', 'b'],
    alt: 'test figure for the bell',
  })

  it('has no bell when the figure has none', () => {
    expect(bellAtPhase({ ...two({ hand: 'N', hang: 'down' }), props: {} }, A, 0, 0)).toBeNull()
  })

  it('matches bellAt without `at`, behind only for the far hand in side view', () => {
    const near = bellAtPhase(two({ hand: 'N', hang: 'down' }), A, 0, 0.3)!
    expect(near.handle).toEqual([10, 120])
    expect(near.behind).toBe(false)
    const far = two({ hand: 'F', hang: 'down' })
    expect(bellAtPhase({ ...far, view: 'side' }, A, 0, 0)!.behind).toBe(true)
    expect(bellAtPhase(far, A, 0, 0)!.behind).toBe(false)
  })

  it('moves the bell from one hand to the other between key poses', () => {
    const spec = two({ hand: 'N', hang: 'down', at: ['N', 'F'] })
    expect(bellAtPhase(spec, A, 0, 0)!.handle).toEqual([10, 120])
    expect(bellAtPhase(spec, A, 0, 0.5)!.handle).toEqual([15, 120])
    expect(bellAtPhase(spec, A, 0, 1)!.handle).toEqual([20, 120])
    // The way back: from F to N.
    expect(bellAtPhase(spec, A, 1, 0)!.handle).toEqual([20, 120])
  })

  it('keeps the figure’s left hand (F) in front in front view, behind in side view', () => {
    const front = two({ hand: 'N', hang: 'down', at: ['N', 'F'] })
    expect(bellAtPhase(front, A, 0, 1)!.behind).toBe(false)
    expect(bellAtPhase({ ...front, view: 'side' }, A, 0, 1)!.behind).toBe(true)
  })

  it('goes behind the body for `back`, switching halfway', () => {
    const spec = two({ hand: 'N', hang: 'down', at: ['both', 'back'] })
    expect(bellAtPhase(spec, A, 0, 0.4)!.behind).toBe(false)
    expect(bellAtPhase(spec, A, 0, 0.6)!.behind).toBe(true)
    expect(bellAtPhase(spec, A, 0, 0.6)!.handle).toEqual([15, 120])
  })
})

describe('blockRect (017)', () => {
  it('gives each size its width and height', () => {
    expect(blockRect({ x: 100, size: 'low' })).toMatchObject({ width: 23, height: 10 })
    expect(blockRect({ x: 100, size: 'medium' })).toMatchObject({ width: 23, height: 15 })
    expect(blockRect({ x: 100, size: 'tall' })).toMatchObject({ width: 15, height: 23 })
  })

  it('centres the block on x and stands it on the mat by default', () => {
    expect(blockRect({ x: 100, size: 'tall' })).toEqual({ x: 92.5, y: 129, width: 15, height: 23 })
  })

  it('stacks one block exactly on another', () => {
    const bottom = blockRect({ x: 100, size: 'low' })
    const top = blockRect({ x: 100, y: 142, size: 'low' })
    expect(top.y + top.height).toBe(bottom.y)
  })
})

describe('strapLines (017)', () => {
  const sole = (x: number) => [x + 5, 150]

  it('runs from each holding hand to the sole of the foot', () => {
    expect(strapLines(A, { hands: 'both', foot: 'N' })).toEqual([
      [A.N.wr, sole(10)],
      [A.F.wr, sole(10)],
    ])
    expect(strapLines(A, { hands: 'F', foot: 'F' })).toEqual([[A.F.wr, sole(20)]])
  })

  it('runs from hand to hand without a foot', () => {
    expect(strapLines(A, { hands: 'both' })).toEqual([[A.N.wr, A.F.wr]])
  })

  it('follows a pose between two key poses', () => {
    const half = interpolatePose(A, B, 0.5)
    const [line] = strapLines(half, { hands: 'both' })
    expect(line).toEqual([half.N.wr, half.F.wr])
  })
})

describe('hold share (018)', () => {
  it('stays in the pose for the given share of each step', () => {
    const t = timingFor('slow', 4, 24, 0.7)
    expect(t.hold).toBeCloseTo(4.2)
    expect(t.move).toBeCloseTo(1.8)
  })

  it('is a quarter when not given', () => {
    expect(timingFor('slow', 2, 4)).toEqual({ hold: 0.5, move: 1.5 })
  })

  it('changes only the slow pace', () => {
    for (const pace of ['flowing', 'brisk', 'hold'] as const)
      expect(timingFor(pace, 2, 10, 0.8)).toEqual(timingFor(pace, 2, 10))
  })
})

describe('fingertips (018)', () => {
  it('moves them with the hand when both poses have them', () => {
    const up: Pose = { ...A, N: { ...A.N, fi: [10, 110] } }
    const down: Pose = { ...B, N: { ...B.N, fi: [30, 130] } }
    expect(interpolatePose(up, down, 0.5).N.fi).toEqual([20, 120])
  })

  it('adds none to a pose without them', () => {
    const half = interpolatePose(A, B, 0.5)
    expect('fi' in half.N).toBe(false)
    expect('fi' in half.F).toBe(false)
  })
})

describe('strapBehind (018)', () => {
  it('is true while moving to, holding or leaving a pose with the strap at the back', () => {
    const at = ['front', 'front', 'back', 'front'] as ('front' | 'back')[]
    expect([0, 1, 2, 3].map((t) => strapBehind({ hands: 'both', at }, t))).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it('covers the move back to a first pose that is behind', () => {
    expect(strapBehind({ hands: 'both', at: ['back', 'front', 'front'] }, 2)).toBe(true)
  })

  it('is false without anchors', () => {
    expect(strapBehind({ hands: 'both' }, 0)).toBe(false)
    expect(strapBehind({ hands: 'both' }, 1)).toBe(false)
  })
})

describe('stayPhaseAt (021)', () => {
  it('waits in the first pose', () => {
    for (const s of [0, 1, 60])
      expect(stayPhaseAt(s, 0)).toEqual({ transition: 0, k: 0, moving: false })
  })

  it('moves to the second pose once, in 1.5 seconds, and stays', () => {
    expect(stayPhaseAt(0, 1)).toEqual({ transition: 0, k: 0, moving: true })
    expect(stayPhaseAt(0.75, 1)).toEqual({ transition: 0, k: 0.5, moving: true })
    for (const s of [1.5, 2, 60])
      expect(stayPhaseAt(s, 1)).toEqual({ transition: 1, k: 0, moving: false, held: true })
  })
})
