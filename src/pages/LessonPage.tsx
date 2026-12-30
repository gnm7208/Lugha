import { Navigate, useParams } from 'react-router-dom'
import { Player } from '../components/Player'
import type { Course } from '../data/types'
import { lessonExercises } from '../lib/exercises'
import { courseLessons } from '../lib/lessons'

export function LessonPage({ course }: { course: Course }) {
  const { lessonId } = useParams()
  const lesson = courseLessons(course).find((l) => l.id === lessonId)
  if (!lesson) return <Navigate to={`/${course.id}`} replace />
  return (
    <Player
      key={lesson.id}
      course={course}
      title={`${lesson.unit.title}, lesson ${lesson.number}`}
      lessonId={lesson.id}
      entries={lesson.entries}
      createExercises={() => lessonExercises(course, lesson.entries)}
    />
  )
}
