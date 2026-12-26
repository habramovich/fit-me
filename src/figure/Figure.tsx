import { useEffect, useMemo, useRef, useState } from 'react'
import type { FigureSpec, Pace, Point, Pose } from '../exercises/types'
import './Figure.css'
import {
  BELL_REACH,
  HEAD_R,
  STAY_MOVE_SECONDS,
  WIDTH,
  arrowPaths,
  bellAtPhase,
  blockRect,
  breathFor,
  collar,
  face,
  facingFor,
  holdEntrySeconds,
  holdPhaseAt,
  labelFor,
  limbPath,
  limbSegments,
  phaseAt,
  poseAt,
  ringDot,
  ringPaths,
  stayPhaseAt,
  strapBehind,
  strapLines,
  timingFor,
  torsoOutline,
  transitionArrows,
  type Phase,
  type Segment,
} from './geometry'
import { useFigureStyle, type FigureStyle } from './style'

const REDUCED_STEP_SECONDS = 2.5
const STAY_NOTE = 'Stay here and breathe slowly'

/** Doodle: the thin line has no thickness to reach a seat, so seats are drawn this much higher. */
const DOODLE_SEAT_LIFT = 6

function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false,
  )
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia(query)
    const update = () => setReduced(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduced
}

/** Seconds of animation time, advancing only while `playing`, up to `limit`. */
function useAnimationClock(playing: boolean, limit = Infinity): number {
  const [elapsed, setElapsed] = useState(0)
  const last = useRef<number | null>(null)
  useEffect(() => {
    if (!playing) {
      last.current = null
      return
    }
    let frame = 0
    const tick = (now: number) => {
      if (last.current !== null) {
        const dt = Math.min(0.1, (now - last.current) / 1000)
        // Unchanged state (at the limit) doesn't re-render.
        setElapsed((e) => Math.min(limit, e + dt))
      }
      last.current = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, limit])
  return elapsed
}

export interface FigureProps {
  spec: FigureSpec
  /** Animate (default true). Pausing freezes the current pose. */
  playing?: boolean
  /** Static first pose with no arrows or captions, for cards. */
  thumbnail?: boolean
  /** Shown when the figure has no per-movement breath (holds, cardio). */
  breathing?: string
  className?: string
  /** Freeze at the start of this transition, showing its arrows (for review renders). */
  still?: number
  /** How fast to move (spec 006 US2); without it, the original fixed timing. */
  pace?: Pace
  /** The version's seconds per repetition, which sets the speed of slow and flowing moves. */
  secondsPerRep?: number
  /** Drawing style; defaults to the person's choice from the shell. */
  figureStyle?: FigureStyle
  /**
   * Pose strip (011 US6): draw key pose `frame` still, small, with the arrows of the move that
   * starts there, and no breath row or caption.
   */
  frame?: number
  /**
   * The key pose of a two-pose figure to stay in (021). Changing it from 0 to 1 plays the move
   * between them once.
   */
  stay?: 0 | 1
}

export function Figure({
  spec,
  playing = true,
  thumbnail = false,
  breathing,
  className,
  still,
  pace,
  secondsPerRep,
  figureStyle,
  frame,
  stay,
}: FigureProps) {
  /** Small and still: a card thumbnail or a pose in the strip. */
  const compact = thumbnail || frame !== undefined
  const chosen = useFigureStyle()
  const doodle = (figureStyle ?? chosen) === 'doodle'
  const reduced = usePrefersReducedMotion()
  const n = spec.keyframes.length
  const holdAt = spec.holdAt ?? 1
  const timing = pace ? timingFor(pace, n, secondsPerRep, spec.holdShare) : undefined
  const animate = playing && !compact && still === undefined
  // A hold's clock stops at its pose, so a still figure doesn't re-render every frame.
  const holding = pace === 'hold'
  // Staying in the first position takes no time; going to the second takes one move.
  const stayLimit = stay === 1 ? STAY_MOVE_SECONDS : 0
  const limit =
    stay !== undefined ? stayLimit : holding && timing ? holdEntrySeconds(holdAt, timing) : Infinity
  const elapsed = useAnimationClock(animate, limit)

  let phase: Phase
  if (frame !== undefined) phase = { transition: frame % n, k: 0, moving: true }
  else if (still !== undefined) phase = { transition: still % n, k: 0, moving: true }
  else if (thumbnail) phase = { transition: 0, k: 0, moving: false }
  // Reduced motion jumps, but still only while playing (the clock has moved).
  else if (stay !== undefined) {
    phase = stayPhaseAt(reduced && elapsed > 0 ? STAY_MOVE_SECONDS : elapsed, stay)
  } else if (holding && reduced) phase = { transition: holdAt % n, k: 0, moving: false, held: true }
  else if (holding && timing) phase = holdPhaseAt(elapsed, n, holdAt, timing)
  else if (reduced) {
    phase = { transition: Math.floor(elapsed / REDUCED_STEP_SECONDS) % n, k: 0, moving: false }
  } else phase = phaseAt(elapsed, n, timing)

  const pose = poseAt(spec, phase)
  const segs = limbSegments(pose, spec.view)
  const facing = useMemo(() => facingFor(spec), [spec])
  const lift = doodle ? DOODLE_SEAT_LIFT : 0

  const arrows = thumbnail || phase.held ? [] : transitionArrows(spec, phase.transition)
  // A held kettlebell follows the hand(s); the far hand's goes behind the body (012). A passed
  // bell moves from hand to hand between key poses (016).
  const bell = bellAtPhase(spec, pose, phase.transition, phase.k)
  const bellEl = bell && <Kettlebell at={bell} doodle={doodle} />
  const bellBehind = bell?.behind ?? false
  // A strap passed over the head goes behind the body while it is at the back (018).
  const strap = spec.props?.strap
  const strapIsBehind = strap ? strapBehind(strap, phase.transition) : false
  const strapEl =
    strap &&
    strapLines(pose, strap).map(([a, b], i) => (
      <line
        key={i}
        className="fm-strap"
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={doodle ? 'var(--doodle-ink)' : 'var(--figure-strap)'}
        strokeWidth="3"
        strokeLinecap="round"
      />
    ))
  const ring = spec.ring ? ringPaths(spec.ring) : null
  const dot = spec.ring ? ringDot(spec.ring, n, phase) : null
  const dotEl = dot && (
    <circle
      cx={dot.point[0]}
      cy={dot.point[1]}
      r="5.5"
      fill="var(--arrow)"
      stroke="#fff"
      strokeWidth="2"
    />
  )
  // Once a hold is in its pose, there's no next move: just the breathing line. A figure that
  // stays names the move only while it waits in the first position (021), and the breath of
  // each move gives way to a note about staying.
  const label = phase.held || stay === 1 ? null : labelFor(spec, phase.transition)
  const breath = phase.held || stay !== undefined ? undefined : breathFor(spec, phase.transition)
  const note = stay !== undefined ? STAY_NOTE : breathing

  return (
    <figure
      className={[
        'fm-figure',
        compact ? 'fm-figure--thumb' : '',
        className ?? '',
        ...(doodle ? ['fm-figure--doodle'] : []),
      ].join(' ')}
    >
      {!compact && (
        <div className="fm-figure__breath" aria-live="polite">
          {breath ? (
            <span
              className={`fm-breath fm-breath--${breath}${phase.moving ? '' : ' fm-breath--next'}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d={breath === 'in' ? 'M12 19V5M6 11l6-6 6 6' : 'M12 5v14M6 13l6 6 6-6'} />
              </svg>
              {phase.moving ? '' : 'Next: '}
              {breath === 'in' ? 'Breathe in' : 'Breathe out'}
            </span>
          ) : note ? (
            <span className="fm-breath fm-breath--note">{note}</span>
          ) : null}
        </div>
      )}
      <svg
        viewBox="0 0 250 180"
        // In the pose strip the list describes each pose; the whole-movement text is said once.
        role={frame !== undefined ? undefined : 'img'}
        aria-label={frame !== undefined ? undefined : spec.alt}
        aria-hidden={frame !== undefined ? true : undefined}
        className="fm-figure__svg"
      >
        <rect x="8" y="152" width="234" height="9" rx="4.5" fill="var(--figure-mat)" />
        {spec.props?.wall !== undefined && (
          <line
            x1={spec.props.wall}
            y1="14"
            x2={spec.props.wall}
            y2="152"
            stroke="var(--figure-prop)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}
        {spec.props?.seat && (
          <path
            d={`M${spec.props.seat[1]} ${spec.props.seat[0] - lift}H${spec.props.seat[2]}M${spec.props.seat[1] + 4} ${spec.props.seat[0] - lift}V152M${spec.props.seat[2] - 4} ${spec.props.seat[0] - lift}V152`}
            stroke="var(--figure-prop)"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        )}
        {spec.props?.chair && (
          <g stroke="var(--figure-prop)" strokeWidth="6" strokeLinecap="round" fill="none">
            <path
              d={`M${spec.props.chair[0]} ${spec.props.chair[1] - lift}H${spec.props.chair[0] + 48}V${spec.props.chair[1] - 56}`}
            />
            <path
              d={`M${spec.props.chair[0] + 4} ${spec.props.chair[1] - lift}V152M${spec.props.chair[0] + 48} ${spec.props.chair[1] - lift}V152`}
            />
          </g>
        )}
        {spec.props?.blocks?.map((b, i) => (
          <rect
            key={i}
            className="fm-block"
            {...blockRect(b)}
            rx="2"
            fill={doodle ? 'var(--doodle-paper)' : 'var(--figure-block)'}
            stroke={doodle ? 'var(--doodle-ink)' : 'none'}
            strokeWidth={doodle ? 2 : 0}
          />
        ))}
        {ring && (
          <path
            d={ring.back}
            stroke="var(--arrow)"
            strokeWidth="3"
            strokeDasharray="1 6"
            strokeLinecap="round"
            fill="none"
            opacity="0.45"
          />
        )}
        {dot && !dot.front && dotEl}
        {bellBehind && bellEl}
        {strapIsBehind && strapEl}
        {doodle ? (
          <DoodleBody
            pose={pose}
            segs={segs}
            view={spec.view}
            facing={facing}
            thumbnail={compact}
          />
        ) : (
          <ClassicBody pose={pose} segs={segs} view={spec.view} />
        )}
        {ring && (
          <path
            d={ring.front}
            stroke="var(--arrow)"
            strokeWidth="3"
            strokeDasharray="1 6"
            strokeLinecap="round"
            fill="none"
          />
        )}
        {dot && dot.front && dotEl}
        {!bellBehind && bellEl}
        {!strapIsBehind && strapEl}
        {arrows.length > 0 && (
          <g opacity={phase.moving || reduced ? 1 : 0.4}>
            {arrows.map((a, i) => {
              const { line, head } = arrowPaths(a)
              return (
                <g key={i}>
                  <path
                    d={line}
                    stroke="var(--arrow)"
                    strokeWidth={frame !== undefined ? 6 : 3}
                    strokeLinecap="round"
                    strokeDasharray={frame !== undefined ? '1 10' : '1 6'}
                    fill="none"
                  />
                  <path
                    d={head}
                    fill="var(--arrow)"
                    // Small poses in the strip need a bigger head to read (011).
                    transform={
                      frame !== undefined
                        ? `translate(${a.q[0]} ${a.q[1]}) scale(1.9) translate(${-a.q[0]} ${-a.q[1]})`
                        : undefined
                    }
                  />
                </g>
              )
            })}
          </g>
        )}
      </svg>
      {/* Always there, two lines tall, so a label that wraps or goes away moves nothing (011). */}
      {!compact && (
        <figcaption
          className={label ? 'fm-figure__label' : 'fm-figure__label fm-figure__label--empty'}
          aria-hidden={label ? undefined : true}
        >
          {label && (
            <span className="fm-figure__label-text">
              {phase.moving ? '' : 'Next: '}
              {label}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

const BELL_R = 8

/** A kettlebell: a round body with a handle loop, the handle at the hand (012). */
function Kettlebell({
  at,
  doodle,
}: {
  at: { handle: [number, number]; body: [number, number] }
  doodle: boolean
}) {
  const dx = at.body[0] - at.handle[0]
  const dy = at.body[1] - at.handle[1]
  const k = 1 / BELL_REACH
  // The handle loop sits on the bell's top, a little toward the body from the hand.
  const loop: [number, number] = [at.handle[0] + dx * k, at.handle[1] + dy * k]
  return (
    <g className="fm-bell" aria-hidden="true">
      <circle
        cx={loop[0]}
        cy={loop[1]}
        r="5"
        fill="none"
        stroke={doodle ? 'var(--doodle-ink)' : 'var(--figure-bell)'}
        strokeWidth={doodle ? 2 : 3}
      />
      <circle
        cx={at.body[0]}
        cy={at.body[1]}
        r={BELL_R}
        fill={doodle ? 'var(--doodle-paper)' : 'var(--figure-bell)'}
        stroke={doodle ? 'var(--doodle-ink)' : 'none'}
        strokeWidth={doodle ? 2 : 0}
      />
    </g>
  )
}

interface BodyProps {
  pose: Required<Pose>
  segs: Segment[]
  view: 'side' | 'front'
}

const isLeg = (s: { part: string }) => s.part === 'thigh' || s.part === 'shin' || s.part === 'foot'

/** A short line from the wrist to the fingertips, where the hand's direction matters (018). */
function Fingers({
  wr,
  fi,
  color,
  width,
}: {
  wr: Point
  fi?: Point
  color: string
  width: number
}) {
  if (!fi) return null
  return (
    <line
      className="fm-hand"
      x1={wr[0]}
      y1={wr[1]}
      x2={fi[0]}
      y2={fi[1]}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  )
}

/** The original solid figure: thick rounded limbs and torso, solid head and hands. */
function ClassicBody({ pose, segs, view }: BodyProps) {
  // Side view: far limbs behind the torso, near limbs in front.
  // Front view: both sides are in front of the torso, legs in one tone and arms in the other.
  const front = view === 'front'
  const behind = front ? [] : segs.filter((s) => s.side === 'F')
  const shown = front ? segs : segs.filter((s) => s.side === 'N')
  const frontLegs = shown.filter(isLeg)
  const frontArms = shown.filter((s) => !isLeg(s))
  const frontHands = front ? [pose.N.wr, pose.F.wr] : [pose.N.wr]
  const f = (x: number) => x.toFixed(1)
  const torso = `M${f(pose.sh[0])} ${f(pose.sh[1])} Q${f(pose.ctrl[0])} ${f(pose.ctrl[1])} ${f(pose.hip[0])} ${f(pose.hip[1])}`

  return (
    <>
      <g stroke="var(--figure-far)" strokeLinecap="round" fill="none">
        {behind.map((s) => (
          <line key={s.part} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} strokeWidth={WIDTH[s.part]} />
        ))}
      </g>
      {!front && (
        <>
          <Fingers wr={pose.F.wr} fi={pose.F.fi} color="var(--figure-far)" width={6} />
          <circle cx={pose.F.wr[0]} cy={pose.F.wr[1]} r="5.5" fill="var(--figure-far)" />
        </>
      )}
      {front && (
        <g stroke="var(--figure-near)" strokeLinecap="round">
          <line
            x1={pose.sh[0] - 15}
            y1={pose.sh[1] + 3}
            x2={pose.sh[0] + 15}
            y2={pose.sh[1] + 3}
            strokeWidth="13"
          />
          <line
            x1={pose.hip[0] - 10}
            y1={pose.hip[1]}
            x2={pose.hip[0] + 10}
            y2={pose.hip[1]}
            strokeWidth="18"
          />
        </g>
      )}
      <path
        d={torso}
        stroke="var(--figure-near)"
        strokeWidth={front ? 26 : WIDTH.torso}
        strokeLinecap="round"
        fill="none"
      />
      <line
        x1={pose.sh[0]}
        y1={pose.sh[1]}
        x2={pose.head[0]}
        y2={pose.head[1]}
        stroke="var(--figure-near)"
        strokeWidth={WIDTH.neck}
        strokeLinecap="round"
      />
      <circle cx={pose.head[0]} cy={pose.head[1]} r="12.5" fill="var(--figure-near)" />
      <g stroke="var(--figure-near)" strokeLinecap="round" fill="none">
        {frontLegs.map((s) => (
          <line
            key={s.side + s.part}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            strokeWidth={WIDTH[s.part]}
          />
        ))}
      </g>
      <g stroke="var(--figure-near-arm)" strokeLinecap="round" fill="none">
        {frontArms.map((s) => (
          <line
            key={s.side + s.part}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            strokeWidth={WIDTH[s.part]}
          />
        ))}
      </g>
      <Fingers wr={pose.N.wr} fi={pose.N.fi} color="var(--figure-near-arm)" width={6} />
      {front && <Fingers wr={pose.F.wr} fi={pose.F.fi} color="var(--figure-near-arm)" width={6} />}
      {frontHands.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="5.5" fill="var(--figure-near-arm)" />
      ))}
    </>
  )
}

/**
 * A line drawing: outlined shirt and head with a face, single-stroke limbs, loops for hands and
 * feet. Thumbnails use a heavier line and solid hands and feet so they survive being small.
 */
function DoodleBody({
  pose,
  segs,
  view,
  facing,
  thumbnail,
}: BodyProps & { facing: 1 | -1; thumbnail: boolean }) {
  const front = view === 'front'
  const looks = face(pose, view, facing)
  const neck = collar(pose)
  const ink = thumbnail ? 4.6 : 2.5
  const paper = 'var(--doodle-paper)'
  const near = 'var(--doodle-ink)'
  // Side view: the far limbs go behind the shirt, in a lighter line. Front view: both in front.
  const far = front ? near : 'var(--doodle-far)'
  const start = (side: 'N' | 'F', part: 'upperArm' | 'thigh'): Point => {
    const s = segs.find((x) => x.side === side && x.part === part)!
    return [s.x1, s.y1]
  }
  const leg = (side: 'N' | 'F', color: string) => {
    const l = pose[side]
    return (
      <g stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={limbPath([start(side, 'thigh'), l.kn, l.an])} strokeWidth={ink} />
        <line x1={l.an[0]} y1={l.an[1]} x2={l.to[0]} y2={l.to[1]} strokeWidth="7.6" />
        {!thumbnail && (
          <line
            x1={l.an[0]}
            y1={l.an[1]}
            x2={l.to[0]}
            y2={l.to[1]}
            stroke={paper}
            strokeWidth={7.6 - 2 * ink}
          />
        )}
      </g>
    )
  }
  const arm = (side: 'N' | 'F', color: string) => {
    const l = pose[side]
    return (
      <g stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={limbPath([start(side, 'upperArm'), l.el, l.wr])} strokeWidth={ink} />
        <Fingers wr={l.wr} fi={l.fi} color={color} width={ink * 1.4} />
        <circle
          cx={l.wr[0]}
          cy={l.wr[1]}
          r="3.6"
          fill={thumbnail ? color : paper}
          strokeWidth={thumbnail ? 2 : ink * 0.9}
        />
      </g>
    )
  }

  return (
    <>
      {!front && leg('F', far)}
      {!front && arm('F', far)}
      <path
        d={torsoOutline(pose, view)}
        fill={paper}
        stroke={near}
        strokeWidth={ink}
        strokeLinejoin="round"
      />
      <line
        x1={neck[0]}
        y1={neck[1]}
        x2={pose.head[0]}
        y2={pose.head[1]}
        stroke={near}
        strokeWidth={ink}
        strokeLinecap="round"
      />
      {looks.nose && (
        <circle
          cx={looks.nose[0]}
          cy={looks.nose[1]}
          r="2.2"
          fill={paper}
          stroke={near}
          strokeWidth={ink * 0.8}
        />
      )}
      <circle
        cx={pose.head[0]}
        cy={pose.head[1]}
        r={HEAD_R - ink / 2}
        fill={paper}
        stroke={near}
        strokeWidth={ink}
      />
      {looks.eyes.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={thumbnail ? 2.2 : 1.6} fill={near} />
      ))}
      <path
        d={looks.mouth}
        stroke={near}
        strokeWidth={ink * 0.75}
        strokeLinecap="round"
        fill="none"
      />
      {front && leg('F', far)}
      {leg('N', near)}
      {front && arm('F', far)}
      {arm('N', near)}
    </>
  )
}
