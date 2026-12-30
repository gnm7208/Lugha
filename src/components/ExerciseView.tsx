import type { Course } from '../data/types'
import type { Exercise } from '../lib/exercises'
import { BuildExercise } from './BuildExercise'
import { ChoiceExercise } from './ChoiceExercise'
import { LearnCard } from './LearnCard'
import { MatchExercise } from './MatchExercise'
import { TypeExercise } from './TypeExercise'

/** Called when the learner moves on: which entries were missed, and whether to ask again later. */
export type OnDone = (missedIds: string[], retry: boolean) => void

export function ExerciseView({ course, exercise, onDone }: { course: Course; exercise: Exercise; onDone: OnDone }) {
  switch (exercise.type) {
    case 'learn':
      return <LearnCard course={course} entry={exercise.entry} onDone={onDone} />
    case 'meaning':
    case 'term':
    case 'listen':
      return <ChoiceExercise course={course} exercise={exercise} onDone={onDone} />
    case 'match':
      return <MatchExercise course={course} exercise={exercise} onDone={onDone} />
    case 'type':
      return <TypeExercise course={course} entry={exercise.entry} onDone={onDone} />
    case 'build':
      return <BuildExercise course={course} exercise={exercise} onDone={onDone} />
  }
}
