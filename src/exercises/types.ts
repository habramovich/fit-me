// Exercise content model. See specs/002-exercise-library-player/data-model.md.

export type Technique = 'yoga' | 'taichi' | 'strength' | 'mobility' | 'stretching' | 'cardio'

export const TECHNIQUES: readonly Technique[] = [
  'yoga',
  'taichi',
  'strength',
  'mobility',
  'stretching',
  'cardio',
]

export const TECHNIQUE_LABEL: Record<Technique, string> = {
  yoga: 'Yoga',
  taichi: 'Tai chi',
  strength: 'Strength',
  mobility: 'Mobility',
  stretching: 'Stretching',
  cardio: 'Cardio',
}

export type BodyArea =
  | 'neck'
  | 'shoulders'
  | 'upperBack'
  | 'lowerBack'
  | 'core'
  | 'hips'
  | 'glutes'
  | 'hamstrings'
  | 'quads'
  | 'knees'
  | 'calves'
  | 'ankles'
  | 'wrists'
  | 'chest'
  | 'arms'
  | 'heart'

export const BODY_AREA_LABEL: Record<BodyArea, string> = {
  neck: 'neck',
  shoulders: 'shoulders',
  upperBack: 'upper back',
  lowerBack: 'lower back',
  core: 'core',
  hips: 'hips',
  glutes: 'glutes',
  hamstrings: 'hamstrings',
  quads: 'thighs',
  knees: 'knees',
  calves: 'calves',
  ankles: 'ankles',
  wrists: 'wrists',
  chest: 'chest',
  arms: 'arms',
  heart: 'heart rate',
}

export type Equipment =
  | 'none'
  | 'mat'
  | 'chair'
  | 'wall'
  | 'band'
  | 'kettlebell'
  /** Yoga strap and yoga blocks (016). */
  | 'strap'
  | 'block'
export type Position = 'standing' | 'seated' | 'kneeling' | 'lying'
export type Intensity = 'gentle' | 'moderate' | 'vigorous'
/** Extra traits the planner looks for. */
export type Tag = 'breathing' | 'balance' | 'boneLoading'
export type Level = 'beginner' | 'intermediate' | 'advanced'
export type Phase = 'warmup' | 'main' | 'cooldown'
export type VersionKey = 'easier' | 'standard' | 'harder'

/** How fast to move (spec 006 US2). */
export type Pace = 'hold' | 'slow' | 'flowing' | 'brisk'

export const PACE_LABEL: Record<Pace, string> = {
  hold: 'Hold',
  slow: 'Slow and controlled',
  flowing: 'Flowing',
  brisk: 'Brisk',
}

export interface RepsDose {
  kind: 'reps'
  reps: number
  /** Recommended range; `reps` is the target inside it. */
  range: [number, number]
  sets: number
  perSide: boolean
  /** e.g. "each direction" for circles; shown after the rep count. */
  repsNote?: string
}

export interface TimeDose {
  kind: 'time'
  seconds: number
  /**
   * For an exercise with two positions done by time (021): the seconds in the first one; the
   * second takes the rest of `seconds`. Only set items get it, never the library.
   */
  switchAt?: number
  range: [number, number]
  perSide: boolean
}

export type Dose = RepsDose | TimeDose

/** A point in the figure's 250 x 180 box. Mat top is at y = 152. */
export type Point = [number, number]

/** One side's limbs: elbow, wrist, knee, ankle, toe. */
export interface Limbs {
  el: Point
  wr: Point
  kn: Point
  an: Point
  to: Point
  /**
   * Fingertips, only where the hand's direction matters (018): a short line is drawn from the
   * wrist. In every key pose of a figure or none, per side.
   */
  fi?: Point
}

export interface Pose {
  head: Point
  /** Shoulder (side view) or shoulder midpoint (front view). */
  sh: Point
  /** Hip (side view) or hip midpoint (front view). */
  hip: Point
  /** Spine bend control point; default is the straight line. */
  ctrl?: Point
  /** Near side (side view) or the figure's right (front view). */
  N: Limbs
  /** Far side (side view) or the figure's left (front view). */
  F: Limbs
}

export interface Arrow {
  p: Point
  q: Point
  /** Sideways bulge of the arc; 0 = straight. */
  bend: number
}

export type Breath = 'in' | 'out'

/** Where a passed kettlebell is in a keyframe (016): a hand, both hands, or both behind the body. */
export type BellHand = 'N' | 'F' | 'both' | 'back'

/** A yoga block in a figure (017). `x` is its middle, `y` its bottom edge (default 152, the mat top). */
export interface Block {
  x: number
  y?: number
  size: 'low' | 'medium' | 'tall'
}

/** Furniture drawn behind the figure. */
export interface Props {
  /** Chair: front edge of the seat at [x, y]; seat runs to the right, backrest on the right. */
  chair?: Point
  /** Wall: vertical line at this x. */
  wall?: number
  /** Yoga blocks, fixed for the whole movement, drawn behind the body (017). */
  blocks?: Block[]
  /**
   * A yoga strap: from the holding hand(s) to the sole of `foot`, or between the two hands (017).
   * Without `foot`, `hands` is `both`.
   */
  strap?: {
    hands: 'N' | 'F' | 'both'
    foot?: 'N' | 'F'
    /**
     * One per keyframe, for a strap passed over the head (018): `back` = behind the body. Not with
     * `foot`.
     */
    at?: ('front' | 'back')[]
  }
  /** Chair seen from the front: seat edge at height y from x1 to x2, with legs to the floor. */
  seat?: [y: number, x1: number, x2: number]
  /**
   * A kettlebell held in the hand(s), drawn at the wrist(s) in every pose (012). `hand`: which
   * hand holds it (`both` = at the midpoint of the wrists). `hang`: `down` = the body of the bell
   * hangs straight below the hand; `arm` = it continues along the forearm, elbow to wrist.
   */
  bell?: {
    hand: 'N' | 'F' | 'both'
    hang: 'down' | 'arm'
    /**
     * One per keyframe, for a bell passed between the hands (016); overrides `hand`. `back` = both
     * hands behind the body: the bell is drawn behind it.
     */
    at?: BellHand[]
  }
}

/**
 * A flat ellipse (a "hoop" seen from slightly above) for movements that circle in the horizontal
 * plane, e.g. hip circles. A dot travels round it in step with the keyframes.
 */
export interface Ring {
  center: Point
  rx: number
  ry: number
  /** Dot angle at keyframe 0, in radians (0 = right, π/2 = front/bottom, π = left). */
  start: number
  /** +1 or -1: which way the dot travels. */
  dir: 1 | -1
}

export interface FigureSpec {
  view: 'side' | 'front'
  props?: Props
  ring?: Ring
  /** 2–4 key poses, looped A → B (→ C …) → A. */
  keyframes: Pose[]
  /** One list per transition (i → i+1, last → first). May be empty when a `ring` shows the path. */
  arrows: Arrow[][]
  /** One short phrase per transition, e.g. "Lift the hips". */
  labels: string[]
  /** One per transition for repeated movements; omitted for holds and cardio. */
  breath?: Breath[]
  /** Screen-reader description of the whole movement. */
  alt: string
  /** For holds: the keyframe the figure moves into and stays on (default 1). */
  holdAt?: number
  /**
   * Share of each step spent still in the pose, 0–0.8, default 0.25; slow pace only (018). For
   * repetitions that stay in each pose, such as presses.
   */
  holdShare?: number
  /**
   * Doodle style, side view: where the face's nose points in keyframe 0. Set only when the
   * automatic guess (from how the joints bend) looks the wrong way in the doodle renders.
   */
  nose?: 'left' | 'right' | 'up' | 'down'
}

export interface Version {
  dose: Dose
  steps: string[]
  cues: string[]
  /** The breathing line, e.g. "Breathe out as you lift, in as you lower". */
  breathing: string
  figure: FigureSpec
  /** For time estimates of rep exercises. */
  secondsPerRep?: number
  /** Cardio: no jumping. */
  lowImpact?: boolean
  /** When this version is done in a different position, e.g. seated cat-cow. */
  position?: Position
  /** Equipment for this version if different from the exercise's. */
  equipment?: Equipment[]
  /** Only when the default from technique and dose is wrong (see `paceOf`). */
  pace?: Pace
  /** Replaces the exercise's Take care note for this version (016). */
  caution?: string
  /**
   * How to use gear this version doesn't need, and what changes (017). Shown only to a person who
   * has it. See specs/017-yoga-batch/contracts/yoga-content.md.
   */
  withGear?: { gear: 'strap' | 'block'; text: string }
}

export interface Exercise {
  id: string
  name: string
  technique: Technique
  worksAreas: BodyArea[]
  loadsAreas: BodyArea[]
  equipment: Equipment[]
  level: Level
  phases: Phase[]
  position: Position
  intensity: Intensity
  tags: Tag[]
  standard: Version
  easier?: Version
  harder?: Version
  batch: number
  /**
   * Take care (016): when to skip or stop, one thing to watch, optionally how to make it easier.
   * 1–2 sentences, 20–180 characters. See specs/016-kettlebell-cautions/contracts/take-care.md.
   */
  caution: string
  /** Only when the default from technique and dose is wrong (see `paceOf`). */
  pace?: Pace
}
