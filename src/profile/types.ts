// Profile model. See specs/003-profile-planner/data-model.md.
import type { BodyArea, Equipment, Level, Phase, Technique } from '../exercises/types'
import { FIGURE_STYLES, type FigureStyle } from '../figure/style'

export type AgeRange = 'u30' | '30s' | '40s' | '50s' | '60s' | '70plus'
export type Sex = 'woman' | 'man'
export type Goal =
  | 'mobility'
  | 'strength'
  | 'balance'
  | 'boneStrength'
  | 'flexibility'
  | 'stressRelief'
  | 'posture'
  | 'energy'
export type Amount = 'none' | 'some' | 'lots'
export type TryNew = 'favourites' | 'mix' | 'new'
export type RoutineId = 'calm' | 'desk' | 'strength' | 'weekend' | 'cardio'
export type HomeEquipment = Exclude<Equipment, 'none'>

export const PROFILE_SCHEMA_VERSION = 1

export interface Profile {
  schemaVersion: number
  setupDone: boolean
  ageRange: AgeRange | null
  sex: Sex | null
  goals: Goal[]
  focusAreas: BodyArea[]
  goEasyAreas: BodyArea[]
  avoidAreas: BodyArea[]
  techniques: Record<Technique, Amount>
  level: Level
  equipment: HomeEquipment[]
  tryNew: TryNew
  routineMinutes: Record<RoutineId, number>
  /** Parts the person likes each exercise in, by exercise id (004). Missing = no preference. */
  phasePrefs: Record<string, Phase[]>
  /** Weekly goal in active minutes (005), 30–600. */
  weeklyMinutes: number
  /** How exercise figures are drawn (007). */
  figureStyle: FigureStyle
  /** Generated music in the player (009). */
  sessionMusic: boolean
  /** Music follows each exercise, or keeps one mood for the whole session (023). */
  musicFollows: MusicFollows
  /** Sound cues in the player (009). */
  soundCues: boolean
  /** The still row of key poses under the figure (011); hidden by default. */
  showPoses: boolean
  /** Ask how it went after an exercise (014): new exercises only, or every one. */
  askRating: AskRating
}

export type MusicFollows = 'exercise' | 'session'

/** When the player asks "too easy / just right / too hard" (014). */
export type AskRating = 'new' | 'all'

export const DEFAULT_PROFILE: Profile = {
  schemaVersion: PROFILE_SCHEMA_VERSION,
  setupDone: false,
  ageRange: null,
  sex: null,
  goals: [],
  focusAreas: [],
  goEasyAreas: [],
  avoidAreas: [],
  techniques: {
    yoga: 'some',
    taichi: 'some',
    strength: 'some',
    mobility: 'some',
    stretching: 'some',
    cardio: 'some',
  },
  level: 'beginner',
  equipment: ['mat', 'chair', 'wall'],
  tryNew: 'mix',
  routineMinutes: { calm: 15, desk: 5, strength: 20, weekend: 35, cardio: 15 },
  phasePrefs: {},
  weeklyMinutes: 90,
  figureStyle: 'classic',
  sessionMusic: false,
  musicFollows: 'exercise',
  soundCues: true,
  showPoses: false,
  askRating: 'new',
}

const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)

/** Fills missing fields with defaults (older or partial records). */
export function withDefaults(stored: Partial<Profile> | null | undefined): Profile {
  const p = stored ?? {}
  return {
    ...DEFAULT_PROFILE,
    ...p,
    techniques: {
      ...DEFAULT_PROFILE.techniques,
      ...(p.techniques ?? {}),
      // Stretching split from Mobility (011): until chosen, it follows the Mobility amount.
      stretching:
        p.techniques?.stretching ?? p.techniques?.mobility ?? DEFAULT_PROFILE.techniques.stretching,
    },
    routineMinutes: { ...DEFAULT_PROFILE.routineMinutes, ...(p.routineMinutes ?? {}) },
    phasePrefs: { ...(p.phasePrefs ?? {}) },
    // Missing or any other value (e.g. from a newer app) reads as Classic.
    figureStyle: FIGURE_STYLES.includes(p.figureStyle as FigureStyle)
      ? (p.figureStyle as FigureStyle)
      : 'classic',
    sessionMusic: bool(p.sessionMusic, DEFAULT_PROFILE.sessionMusic),
    // Missing or any other value reads as the default: each exercise.
    musicFollows: p.musicFollows === 'session' ? 'session' : 'exercise',
    soundCues: bool(p.soundCues, DEFAULT_PROFILE.soundCues),
    showPoses: bool(p.showPoses, DEFAULT_PROFILE.showPoses),
    // Missing or any other value reads as the default: new exercises only.
    askRating: p.askRating === 'all' ? 'all' : 'new',
  }
}

export const FIGURE_STYLE_LABEL: Record<FigureStyle, string> = {
  classic: 'Classic',
  doodle: 'Doodle',
}

export const AGE_LABEL: Record<AgeRange, string> = {
  u30: 'Under 30',
  '30s': '30–39',
  '40s': '40–49',
  '50s': '50–59',
  '60s': '60–69',
  '70plus': '70+',
}

export const GOAL_LABEL: Record<Goal, string> = {
  mobility: 'Mobility',
  strength: 'Strength',
  balance: 'Balance',
  boneStrength: 'Bone strength',
  flexibility: 'Flexibility',
  stressRelief: 'Stress relief',
  posture: 'Posture',
  energy: 'Energy',
}

export const AMOUNT_LABEL: Record<Amount, string> = { none: 'None', some: 'Some', lots: 'Lots' }

export const TRY_NEW_LABEL: Record<TryNew, string> = {
  favourites: 'Mostly favourites',
  mix: 'A mix',
  new: 'Mostly new',
}

export const EQUIPMENT_LABEL: Record<HomeEquipment, string> = {
  mat: 'Mat',
  chair: 'Chair',
  wall: 'Free wall space',
  band: 'Resistance band',
  kettlebell: 'Kettlebell',
  strap: 'Yoga strap',
  block: 'Yoga blocks',
}
