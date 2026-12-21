// Exercises added in the app (spec 008): the form draft, its checks, and the stored shape.
// See specs/008-custom-exercises/data-model.md. The rules in firestore.rules check the same
// shape, so a write queued offline isn't refused later.
import {
  BODY_AREA_LABEL,
  TECHNIQUES,
  type BodyArea,
  type Dose,
  type Equipment,
  type Exercise,
  type Intensity,
  type Level,
  type Phase,
  type Position,
  type Tag,
  type Technique,
} from './types'

export const CUSTOM_SCHEMA_VERSION = 1
export const IMAGE_PREFIX = 'data:image/jpeg;base64,'
export const IMAGE_MAX_CHARS = 200_000
export const DEFAULT_BREATHING = 'Breathe steadily.'
export const FALLBACK_NAME = 'a FitMe member'

export const LIMITS = {
  name: 60,
  steps: 10,
  step: 200,
  cues: 5,
  cue: 60,
  breathing: 200,
  repsMax: 100,
  sets: 5,
  secondsMin: 5,
  secondsMax: 600,
  secondsPerRep: 30,
} as const

export const BODY_AREAS = Object.keys(BODY_AREA_LABEL) as BodyArea[]
export const EQUIPMENT: Equipment[] = ['none', 'mat', 'chair', 'wall', 'band', 'kettlebell']
export const POSITIONS: Position[] = ['standing', 'seated', 'kneeling', 'lying']
export const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced']
export const INTENSITIES: Intensity[] = ['gentle', 'moderate', 'vigorous']
export const PHASES: Phase[] = ['warmup', 'main', 'cooldown']
export const TAGS: Tag[] = ['breathing', 'balance', 'boneLoading']

/** The exercise fields stored in `customExercises/{id}`, besides who and when. */
export interface ExerciseFields {
  name: string
  technique: Technique
  worksAreas: BodyArea[]
  loadsAreas: BodyArea[]
  equipment: Equipment[]
  position: Position
  level: Level
  intensity: Intensity
  phases: Phase[]
  tags: Tag[]
  dose: Dose
  secondsPerRep: number
  steps: string[]
  cues: string[]
  breathing: string
  image?: string
  /** Asks the developer for a drawn figure (US5); absent means no. */
  figureWanted?: boolean
}

/** The form as edited: numbers as text, steps and cues one per line. */
export interface ExerciseDraft {
  name: string
  technique: Technique | ''
  worksAreas: BodyArea[]
  loadsAreas: BodyArea[]
  equipment: Equipment[]
  position: Position | ''
  level: Level | ''
  intensity: Intensity | ''
  phases: Phase[]
  tags: Tag[]
  doseKind: 'reps' | 'time'
  target: string
  min: string
  max: string
  sets: string
  perSide: boolean
  secondsPerRep: string
  steps: string
  cues: string
  breathing: string
  image: string | null
  figureWanted: boolean
}

export type DraftField =
  | 'name'
  | 'technique'
  | 'worksAreas'
  | 'equipment'
  | 'position'
  | 'level'
  | 'intensity'
  | 'phases'
  | 'dose'
  | 'sets'
  | 'secondsPerRep'
  | 'steps'
  | 'cues'
  | 'breathing'
  | 'image'

export type DraftErrors = Partial<Record<DraftField, string>>

export function emptyDraft(): ExerciseDraft {
  return {
    name: '',
    technique: '',
    worksAreas: [],
    loadsAreas: [],
    equipment: ['none'],
    position: '',
    level: 'beginner',
    intensity: 'gentle',
    phases: [],
    tags: [],
    doseKind: 'reps',
    target: '10',
    min: '8',
    max: '12',
    sets: '1',
    perSide: false,
    secondsPerRep: '4',
    steps: '',
    cues: '',
    breathing: '',
    image: null,
    figureWanted: false,
  }
}

const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const int = (text: string): number | null => {
  const n = Number(text.trim())
  return text.trim() !== '' && Number.isInteger(n) ? n : null
}

/** Checks a draft against the limits in data-model.md; on success returns the fields to store. */
export function validateDraft(
  d: ExerciseDraft,
): { ok: true; fields: ExerciseFields } | { ok: false; errors: DraftErrors } {
  const errors: DraftErrors = {}
  const name = d.name.trim()
  if (!name) errors.name = 'Give it a name.'
  else if (name.length > LIMITS.name) errors.name = `At most ${LIMITS.name} characters.`
  if (!d.technique) errors.technique = 'Choose a technique.'
  if (d.worksAreas.length === 0) errors.worksAreas = 'Choose at least one body area.'
  if (d.equipment.length === 0) errors.equipment = 'Choose “No equipment” or what it needs.'
  if (!d.position) errors.position = 'Choose a position.'
  if (!d.level) errors.level = 'Choose a level.'
  if (!d.intensity) errors.intensity = 'Choose an intensity.'
  if (d.phases.length === 0) errors.phases = 'Choose at least one part of a session.'

  const target = int(d.target)
  const min = int(d.min)
  const max = int(d.max)
  let dose: Dose | null = null
  if (d.doseKind === 'reps') {
    const sets = int(d.sets)
    if (target === null || min === null || max === null) {
      errors.dose = 'Enter whole numbers for repetitions and the range.'
    } else if (!(1 <= min && min <= target && target <= max && max <= LIMITS.repsMax)) {
      errors.dose = `The target must be inside the range, between 1 and ${LIMITS.repsMax}.`
    }
    if (sets === null || sets < 1 || sets > LIMITS.sets) errors.sets = `1 to ${LIMITS.sets} sets.`
    if (!errors.dose && !errors.sets) {
      dose = {
        kind: 'reps',
        reps: target!,
        range: [min!, max!],
        sets: sets!,
        perSide: d.perSide,
      }
    }
  } else {
    const { secondsMin: lo, secondsMax: hi } = LIMITS
    if (target === null || min === null || max === null) {
      errors.dose = 'Enter whole numbers of seconds for the time and the range.'
    } else if (!(lo <= min && min <= target && target <= max && max <= hi)) {
      errors.dose = `The time must be inside the range, between ${lo} and ${hi} seconds.`
    } else {
      dose = { kind: 'time', seconds: target, range: [min, max], perSide: d.perSide }
    }
  }

  const spr = int(d.secondsPerRep)
  if (spr === null || spr < 1 || spr > LIMITS.secondsPerRep) {
    errors.secondsPerRep = `1 to ${LIMITS.secondsPerRep} seconds.`
  }

  const steps = lines(d.steps)
  if (steps.length === 0) errors.steps = 'Add at least one step.'
  else if (steps.length > LIMITS.steps) errors.steps = `At most ${LIMITS.steps} steps.`
  else if (steps.some((s) => s.length > LIMITS.step)) {
    errors.steps = `Each step at most ${LIMITS.step} characters.`
  }
  const cues = lines(d.cues)
  if (cues.length > LIMITS.cues) errors.cues = `At most ${LIMITS.cues} cues.`
  else if (cues.some((c) => c.length > LIMITS.cue)) {
    errors.cues = `Each cue at most ${LIMITS.cue} characters.`
  }
  const breathing = d.breathing.trim()
  if (breathing.length > LIMITS.breathing) errors.breathing = `At most ${LIMITS.breathing} characters.`
  if (d.image !== null && !isStoredImage(d.image)) errors.image = 'That photo is too large.'

  if (Object.keys(errors).length > 0 || !dose) return { ok: false, errors }
  const fields: ExerciseFields = {
    name,
    technique: d.technique as Technique,
    worksAreas: [...d.worksAreas],
    loadsAreas: [...d.loadsAreas],
    equipment: [...d.equipment],
    position: d.position as Position,
    level: d.level as Level,
    intensity: d.intensity as Intensity,
    phases: PHASES.filter((p) => d.phases.includes(p)),
    tags: [...d.tags],
    dose,
    secondsPerRep: spr!,
    steps,
    cues,
    breathing,
  }
  if (d.image !== null) fields.image = d.image
  if (d.figureWanted) fields.figureWanted = true
  return { ok: true, fields }
}

export function isStoredImage(value: unknown): value is string {
  return (
    typeof value === 'string' && value.startsWith(IMAGE_PREFIX) && value.length <= IMAGE_MAX_CHARS
  )
}

/** The stored fields of an added exercise, for comparing with an edited draft. */
export function fieldsOf(e: Exercise): ExerciseFields {
  const v = e.standard
  const fields: ExerciseFields = {
    name: e.name,
    technique: e.technique,
    worksAreas: e.worksAreas,
    loadsAreas: e.loadsAreas,
    equipment: e.equipment,
    position: e.position,
    level: e.level,
    intensity: e.intensity,
    phases: e.phases,
    tags: e.tags,
    dose: v.dose,
    secondsPerRep: v.secondsPerRep ?? 4,
    steps: v.steps,
    cues: v.cues,
    breathing: v.breathing === DEFAULT_BREATHING ? '' : v.breathing,
  }
  if (v.image) fields.image = v.image
  if (e.figureWanted) fields.figureWanted = true
  return fields
}

/** Fills the edit form from an added exercise. */
export function toDraft(e: Exercise): ExerciseDraft {
  const f = fieldsOf(e)
  const d = f.dose
  return {
    name: f.name,
    technique: f.technique,
    worksAreas: [...f.worksAreas],
    loadsAreas: [...f.loadsAreas],
    equipment: [...f.equipment],
    position: f.position,
    level: f.level,
    intensity: f.intensity,
    phases: [...f.phases],
    tags: [...f.tags],
    doseKind: d.kind,
    target: String(d.kind === 'reps' ? d.reps : d.seconds),
    min: String(d.range[0]),
    max: String(d.range[1]),
    sets: String(d.kind === 'reps' ? d.sets : 1),
    perSide: d.perSide,
    secondsPerRep: String(f.secondsPerRep),
    steps: f.steps.join('\n'),
    cues: f.cues.join('\n'),
    breathing: f.breathing,
    image: f.image ?? null,
    figureWanted: f.figureWanted === true,
  }
}

/**
 * The fields that differ, for an update of only what changed. A removed photo is `image: null`
 * (the repository deletes the field).
 */
export function changedFields(
  before: ExerciseFields,
  after: ExerciseFields,
): Partial<Record<keyof ExerciseFields, unknown>> {
  const out: Partial<Record<keyof ExerciseFields, unknown>> = {}
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]) as Set<
    keyof ExerciseFields
  >
  for (const k of keys) {
    if (JSON.stringify(before[k]) === JSON.stringify(after[k])) continue
    out[k] = after[k] === undefined ? null : after[k]
  }
  return out
}

/** The name shown as "Added by …": the first word of the Google display name. */
export function firstName(displayName: string | null | undefined): string {
  const first = (displayName ?? '').trim().split(/\s+/)[0] ?? ''
  return first.slice(0, 40) || FALLBACK_NAME
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback

const listOf = <T extends string>(value: unknown, allowed: readonly T[]): T[] =>
  Array.isArray(value) ? value.filter((v): v is T => allowed.includes(v as T)) : []

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && v !== '') : []

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

function readDose(value: unknown): Dose | null {
  if (typeof value !== 'object' || value === null) return null
  const d = value as Record<string, unknown>
  const range = Array.isArray(d.range) ? d.range.map(num) : []
  if (range.length !== 2 || range[0] === null || range[1] === null) return null
  const r: [number, number] = [range[0], range[1]]
  const perSide = d.perSide === true
  if (d.kind === 'reps') {
    const reps = num(d.reps)
    if (reps === null) return null
    return { kind: 'reps', reps, range: r, sets: num(d.sets) ?? 1, perSide }
  }
  if (d.kind === 'time') {
    const seconds = num(d.seconds)
    if (seconds === null) return null
    return { kind: 'time', seconds, range: r, perSide }
  }
  return null
}

/** Turns a stored document into an Exercise, or null when its name, technique or dose is unreadable. */
export function fromDoc(id: string, data: Record<string, unknown>): Exercise | null {
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const technique = TECHNIQUES.includes(data.technique as Technique)
    ? (data.technique as Technique)
    : null
  const dose = readDose(data.dose)
  if (!name || !technique || !dose) return null
  const equipment = listOf(data.equipment, EQUIPMENT)
  const phases = listOf(data.phases, PHASES)
  const breathing = typeof data.breathing === 'string' ? data.breathing.trim() : ''
  const steps = strings(data.steps)
  return {
    id,
    name,
    technique,
    worksAreas: listOf(data.worksAreas, BODY_AREAS),
    loadsAreas: listOf(data.loadsAreas, BODY_AREAS),
    equipment: equipment.length > 0 ? equipment : ['none'],
    level: oneOf(data.level, LEVELS, 'beginner'),
    phases: phases.length > 0 ? phases : ['main'],
    position: oneOf(data.position, POSITIONS, 'standing'),
    intensity: oneOf(data.intensity, INTENSITIES, 'gentle'),
    tags: listOf(data.tags, TAGS),
    batch: 0,
    ...(data.figureWanted === true ? { figureWanted: true } : {}),
    addedBy: {
      uid: typeof data.createdBy === 'string' ? data.createdBy : '',
      name:
        typeof data.createdByName === 'string' && data.createdByName
          ? data.createdByName
          : FALLBACK_NAME,
    },
    standard: {
      dose,
      steps: steps.length > 0 ? steps : [name],
      cues: strings(data.cues),
      breathing: breathing || DEFAULT_BREATHING,
      secondsPerRep: num(data.secondsPerRep) ?? 4,
      ...(isStoredImage(data.image) ? { image: data.image } : {}),
    },
  }
}
