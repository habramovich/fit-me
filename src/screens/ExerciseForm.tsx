// Add or edit an exercise added in the app (spec 008 US1, US2, US4, US5).
import { useId, useState } from 'react'
import { useLibrary } from '../app/libraryContext'
import { goBack, href, navigate, replaceRoute } from '../app/router'
import { EXERCISE_EQUIPMENT_LABEL, getExercise } from '../exercises'
import {
  BODY_AREAS,
  EQUIPMENT,
  INTENSITIES,
  LEVELS,
  LIMITS,
  PHASES,
  POSITIONS,
  TAGS,
  changedFields,
  emptyDraft,
  fieldsOf,
  toDraft,
  validateDraft,
  type DraftErrors,
  type DraftField,
  type ExerciseDraft,
} from '../exercises/custom'
import { shrinkImage } from '../exercises/image'
import { hasDetails, searchLinks, similarExercises, startFrom } from '../exercises/similar'
import {
  BODY_AREA_LABEL,
  TECHNIQUES,
  TECHNIQUE_LABEL,
  type Equipment,
  type Exercise,
  type Intensity,
  type Level,
  type Phase,
  type Position,
  type Tag,
} from '../exercises/types'
import { ChipMulti, ChipOne, Segmented } from './controls'
import { TechniqueTag } from './parts'

const POSITION_LABEL: Record<Position, string> = {
  standing: 'Standing',
  seated: 'Seated',
  kneeling: 'Kneeling',
  lying: 'Lying',
}
const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}
const INTENSITY_LABEL: Record<Intensity, string> = {
  gentle: 'Gentle',
  moderate: 'Moderate',
  vigorous: 'Vigorous',
}
const PHASE_LABEL: Record<Phase, string> = {
  warmup: 'Warm-up',
  main: 'Main',
  cooldown: 'Cool-down',
}
const TAG_LABEL: Record<Tag, string> = {
  breathing: 'Breathing',
  balance: 'Balance',
  boneLoading: 'Bone loading',
}

/** Order in which a failed save moves to the first problem. */
const FIELD_ORDER: DraftField[] = [
  'name',
  'image',
  'technique',
  'worksAreas',
  'equipment',
  'position',
  'level',
  'intensity',
  'phases',
  'dose',
  'sets',
  'secondsPerRep',
  'steps',
  'cues',
  'breathing',
]

const backToLibrary = () => goBack({ name: 'library' })

export function ExerciseForm({ id }: { id?: string }) {
  const library = useLibrary()
  if (id && !library.ready) {
    return (
      <main className="screen">
        <p className="muted">Loading…</p>
      </main>
    )
  }
  const exercise = id ? getExercise(id) : undefined
  if (id) {
    // Only the person who added it may edit it, and not once a built-in has replaced it (FR-005).
    const editable =
      exercise?.addedBy !== undefined && exercise.id === id && exercise.addedBy.uid === library.uid
    if (!editable) {
      return (
        <main className="screen">
          <h1>Edit exercise</h1>
          <p className="card">
            {exercise
              ? 'Only the person who added this exercise can change it.'
              : 'That exercise isn’t in the library.'}
          </p>
          <a className="btn btn--outline" href={href({ name: 'library' })}>
            Back to the Library
          </a>
        </main>
      )
    }
  }
  return <Form key={id ?? 'new'} exercise={exercise} />
}

function Form({ exercise }: { exercise: Exercise | undefined }) {
  const library = useLibrary()
  const uid = useId()
  const [draft, setDraft] = useState<ExerciseDraft>(() =>
    exercise ? toDraft(exercise) : emptyDraft(),
  )
  const [errors, setErrors] = useState<DraftErrors>({})
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoNote, setPhotoNote] = useState<string | null>(null)

  const set = <K extends keyof ExerciseDraft>(key: K, value: ExerciseDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const suggestions = exercise ? [] : similarExercises(draft.name, library.all)
  const links = searchLinks(draft.name)
  const filledIn = hasDetails(draft, emptyDraft())

  const open = (e: Exercise) => {
    if (filledIn && !window.confirm('Leave this form? What you’ve filled in will be lost.')) return
    navigate({ name: 'exercise', id: e.id })
  }
  const begin = (e: Exercise) => {
    if (filledIn && !window.confirm(`Replace what you’ve filled in with ${e.name}’s details?`)) {
      return
    }
    setDraft((d) => startFrom(d, e))
    setErrors({})
  }

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return
    setPhotoBusy(true)
    setPhotoNote(null)
    const result = await shrinkImage(file)
    setPhotoBusy(false)
    if (result.ok) set('image', result.dataUrl)
    else {
      setPhotoNote(
        result.reason === 'tooLarge'
          ? 'That photo can’t be made small enough. Try another, or save without one.'
          : 'That file couldn’t be read as a photo.',
      )
    }
  }

  const setEquipment = (next: Equipment[]) => {
    // "No equipment" and the rest exclude each other; the latest choice wins.
    const added = next.find((e) => !draft.equipment.includes(e))
    if (added === 'none') set('equipment', ['none'])
    else
      set(
        'equipment',
        next.filter((e) => e !== 'none'),
      )
  }

  const save = (ev: React.FormEvent) => {
    ev.preventDefault()
    const result = validateDraft(draft)
    if (!result.ok) {
      setErrors(result.errors)
      const first = FIELD_ORDER.find((k) => result.errors[k])
      if (first) document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    setErrors({})
    if (exercise) {
      const changes = changedFields(fieldsOf(exercise), result.fields)
      if (Object.keys(changes).length > 0) library.update(exercise.id, changes)
      replaceRoute({ name: 'exercise', id: exercise.id })
    } else {
      const id = library.add(result.fields)
      replaceRoute({ name: 'exercise', id })
    }
  }

  const err = (k: DraftField) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="field__error" role="alert">
        {errors[k]}
      </p>
    ) : null
  const described = (k: DraftField, hint?: string) =>
    [errors[k] ? `${uid}-${k}-err` : null, hint].filter(Boolean).join(' ') || undefined
  const invalid = (k: DraftField) => Boolean(errors[k])
  const isReps = draft.doseKind === 'reps'

  return (
    <main className="screen">
      <button type="button" className="back-link back-link--button" onClick={backToLibrary}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Back
      </button>
      <h1>{exercise ? 'Edit exercise' : 'Add an exercise'}</h1>

      <form className="stack ex-form" onSubmit={save} noValidate>
        <div className="field">
          <label htmlFor={`${uid}-name`}>Name</label>
          <input
            id={`${uid}-name`}
            value={draft.name}
            maxLength={LIMITS.name}
            placeholder="e.g. Towel calf stretch"
            autoComplete="off"
            aria-invalid={invalid('name')}
            aria-describedby={described('name')}
            onChange={(e) => set('name', e.target.value)}
          />
          {err('name')}
        </div>

        {suggestions.length > 0 && (
          <section className="stack-sm" aria-labelledby={`${uid}-similar`}>
            <h2 id={`${uid}-similar`} className="field__hint">
              Already in the library?
            </h2>
            <ul className="similar">
              {suggestions.map((e) => (
                <li key={e.id}>
                  <span className="similar__name">{e.name}</span>
                  <TechniqueTag technique={e.technique} />
                  <span className="similar__actions">
                    <button type="button" className="btn btn--outline" onClick={() => open(e)}>
                      Open
                    </button>
                    <button type="button" className="btn btn--outline" onClick={() => begin(e)}>
                      Start from this
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {links && (
          <div className="look-up">
            <a
              className="btn btn--outline"
              href={links.web}
              target="_blank"
              rel="noopener noreferrer"
            >
              Search the web
            </a>
            <a
              className="btn btn--outline"
              href={links.videos}
              target="_blank"
              rel="noopener noreferrer"
            >
              Search videos
            </a>
          </div>
        )}

        <fieldset>
          <legend>Photo (optional)</legend>
          <p className="field__hint" id={`${uid}-photo-note`}>
            Everyone you share FitMe with will see this photo.
          </p>
          {draft.image && (
            <img className="photo-pick__preview" src={draft.image} alt="Chosen photo" />
          )}
          <div className="row-wrap">
            <label className="btn btn--outline" htmlFor={`${uid}-image`}>
              {draft.image ? 'Change photo' : 'Take or choose a photo'}
            </label>
            <input
              id={`${uid}-image`}
              className="visually-hidden"
              type="file"
              accept="image/*"
              aria-describedby={`${uid}-photo-note`}
              onChange={(e) => {
                void pickPhoto(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            {draft.image && (
              <button type="button" className="btn btn--outline" onClick={() => set('image', null)}>
                Remove photo
              </button>
            )}
          </div>
          {photoBusy && <p className="muted small">Making the photo smaller…</p>}
          {photoNote && <p className="field__error">{photoNote}</p>}
          {err('image')}
        </fieldset>

        <div className="ex-form__group">
          <p id={`${uid}-technique`} className="ex-form__label" tabIndex={-1}>
            Technique
          </p>
          <ChipOne
            label="Technique"
            options={TECHNIQUES}
            labels={TECHNIQUE_LABEL}
            value={draft.technique || null}
            onChange={(v) => set('technique', v ?? '')}
          />
          {err('technique')}
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-worksAreas`} className="ex-form__label" tabIndex={-1}>
            Body areas it works
          </p>
          <ChipMulti
            label="Body areas it works"
            options={BODY_AREAS}
            labels={BODY_AREA_LABEL}
            value={draft.worksAreas}
            onChange={(v) => set('worksAreas', v)}
          />
          <p className="field__hint">Choose the main one first.</p>
          {err('worksAreas')}
        </div>

        <div className="ex-form__group">
          <p className="ex-form__label">Body areas it strains (optional)</p>
          <ChipMulti
            label="Body areas it strains"
            options={BODY_AREAS}
            labels={BODY_AREA_LABEL}
            value={draft.loadsAreas}
            onChange={(v) => set('loadsAreas', v)}
          />
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-equipment`} className="ex-form__label" tabIndex={-1}>
            Equipment
          </p>
          <ChipMulti
            label="Equipment"
            options={EQUIPMENT}
            labels={EXERCISE_EQUIPMENT_LABEL}
            value={draft.equipment}
            onChange={setEquipment}
          />
          {err('equipment')}
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-position`} className="ex-form__label" tabIndex={-1}>
            Position
          </p>
          <ChipOne
            label="Position"
            options={POSITIONS}
            labels={POSITION_LABEL}
            value={draft.position || null}
            onChange={(v) => set('position', v ?? '')}
          />
          {err('position')}
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-level`} className="ex-form__label" tabIndex={-1}>
            Level
          </p>
          <ChipOne
            label="Level"
            options={LEVELS}
            labels={LEVEL_LABEL}
            value={draft.level || null}
            onChange={(v) => set('level', v ?? '')}
          />
          {err('level')}
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-intensity`} className="ex-form__label" tabIndex={-1}>
            Intensity
          </p>
          <ChipOne
            label="Intensity"
            options={INTENSITIES}
            labels={INTENSITY_LABEL}
            value={draft.intensity || null}
            onChange={(v) => set('intensity', v ?? '')}
          />
          {err('intensity')}
        </div>

        <div className="ex-form__group">
          <p id={`${uid}-phases`} className="ex-form__label" tabIndex={-1}>
            Parts of a session
          </p>
          <ChipMulti
            label="Parts of a session"
            options={PHASES}
            labels={PHASE_LABEL}
            value={draft.phases}
            onChange={(v) => set('phases', v)}
          />
          {err('phases')}
        </div>

        <div className="ex-form__group">
          <p className="ex-form__label">Good for (optional)</p>
          <ChipMulti
            label="Good for"
            options={TAGS}
            labels={TAG_LABEL}
            value={draft.tags}
            onChange={(v) => set('tags', v)}
          />
        </div>

        <fieldset>
          <legend>Amount</legend>
          <Segmented
            label="Count by"
            options={['reps', 'time'] as const}
            labels={{ reps: 'Repetitions', time: 'Time' }}
            value={draft.doseKind}
            onChange={(k) =>
              setDraft((d) =>
                d.doseKind === k
                  ? d
                  : k === 'reps'
                    ? { ...d, doseKind: k, target: '10', min: '8', max: '12' }
                    : { ...d, doseKind: k, target: '30', min: '20', max: '45' },
              )
            }
          />
          <div className="field-row">
            <NumberField
              id={`${uid}-dose`}
              label={isReps ? 'Repetitions' : 'Seconds'}
              value={draft.target}
              onChange={(v) => set('target', v)}
              invalid={invalid('dose')}
              describedBy={described('dose')}
            />
            <NumberField
              id={`${uid}-min`}
              label="Range from"
              value={draft.min}
              onChange={(v) => set('min', v)}
              invalid={invalid('dose')}
              describedBy={described('dose')}
            />
            <NumberField
              id={`${uid}-max`}
              label="to"
              value={draft.max}
              onChange={(v) => set('max', v)}
              invalid={invalid('dose')}
              describedBy={described('dose')}
            />
            {isReps && (
              <NumberField
                id={`${uid}-sets`}
                label="Sets"
                value={draft.sets}
                onChange={(v) => set('sets', v)}
                invalid={invalid('sets')}
                describedBy={described('sets')}
              />
            )}
          </div>
          <p className="field__hint">The recommended range; the target must be inside it.</p>
          {err('dose')}
          {err('sets')}
          <label className="check">
            <input
              type="checkbox"
              checked={draft.perSide}
              onChange={(e) => set('perSide', e.target.checked)}
            />
            Each side
          </label>
          {isReps && (
            <div className="field">
              <label htmlFor={`${uid}-secondsPerRep`}>Seconds per repetition</label>
              <input
                id={`${uid}-secondsPerRep`}
                inputMode="numeric"
                value={draft.secondsPerRep}
                aria-invalid={invalid('secondsPerRep')}
                aria-describedby={described('secondsPerRep')}
                onChange={(e) => set('secondsPerRep', e.target.value)}
              />
              {err('secondsPerRep')}
            </div>
          )}
        </fieldset>

        <div className="field">
          <label htmlFor={`${uid}-steps`}>Steps</label>
          <textarea
            id={`${uid}-steps`}
            rows={5}
            value={draft.steps}
            placeholder={'One step per line, e.g.\nLoop a towel round the ball of your foot.'}
            aria-invalid={invalid('steps')}
            aria-describedby={described('steps', `${uid}-steps-hint`)}
            onChange={(e) => set('steps', e.target.value)}
          />
          <p id={`${uid}-steps-hint`} className="field__hint">
            One per line, up to {LIMITS.steps}.
          </p>
          {err('steps')}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-cues`}>Cues (optional)</label>
          <textarea
            id={`${uid}-cues`}
            rows={3}
            value={draft.cues}
            placeholder={'Short reminders, one per line, e.g.\nKnee straight'}
            aria-invalid={invalid('cues')}
            aria-describedby={described('cues')}
            onChange={(e) => set('cues', e.target.value)}
          />
          {err('cues')}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-breathing`}>Breathing (optional)</label>
          <input
            id={`${uid}-breathing`}
            value={draft.breathing}
            maxLength={LIMITS.breathing}
            placeholder="e.g. Breathe out as you pull"
            aria-invalid={invalid('breathing')}
            aria-describedby={described('breathing')}
            onChange={(e) => set('breathing', e.target.value)}
          />
          {err('breathing')}
        </div>

        <div className="field">
          <label className="check">
            <input
              type="checkbox"
              checked={draft.figureWanted}
              aria-describedby={`${uid}-figure-hint`}
              onChange={(e) => set('figureWanted', e.target.checked)}
            />
            Ask for a drawn figure
          </label>
          <p id={`${uid}-figure-hint`} className="field__hint">
            An animated figure is drawn for it in a later update; until then the photo shows.
          </p>
        </div>

        <button type="submit" className="btn btn--primary" disabled={photoBusy}>
          {exercise ? 'Save changes' : 'Save exercise'}
        </button>
      </form>
    </main>
  )
}

function NumberField({
  id,
  label,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  invalid: boolean
  describedBy?: string
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))}
      />
    </div>
  )
}
