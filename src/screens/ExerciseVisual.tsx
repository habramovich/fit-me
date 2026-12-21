// What an exercise looks like on screen (spec 008 FR-007, research R9): its animated figure,
// the photo of an exercise added in the app, or a plain card with its technique.
import { TECHNIQUE_LABEL, type Exercise, type Version } from '../exercises/types'
import { Figure, type FigureProps } from '../figure/Figure'

export function ExerciseVisual({
  exercise,
  version,
  ...figure
}: { exercise: Exercise; version: Version } & Omit<FigureProps, 'spec'>) {
  if (version.figure) return <Figure spec={version.figure} {...figure} />
  const { thumbnail = false, breathing, className } = figure
  const classes = ['ex-visual', thumbnail && 'ex-visual--thumb', className].filter(Boolean)
  const caption = breathing && !thumbnail && (
    <figcaption className="muted small">{breathing}</figcaption>
  )
  if (version.image) {
    return (
      <figure className={classes.join(' ')}>
        <img className="ex-visual__photo" src={version.image} alt={exercise.name} />
        {caption}
      </figure>
    )
  }
  return (
    <figure className={classes.join(' ')}>
      <div
        className={`ex-visual__plain ex-visual__plain--${exercise.technique}`}
        role="img"
        aria-label={`${exercise.name}: no picture`}
      >
        <span aria-hidden="true">
          {thumbnail ? TECHNIQUE_LABEL[exercise.technique][0] : TECHNIQUE_LABEL[exercise.technique]}
        </span>
      </div>
      {caption}
    </figure>
  )
}
