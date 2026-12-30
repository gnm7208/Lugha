import { useState } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { Player } from '../components/Player'
import { courseEntries } from '../data'
import type { Course, Entry } from '../data/types'
import { progressStore } from '../hooks/useProgress'
import { reviewExercises } from '../lib/exercises'
import { courseProgress, dueEntries, REVIEW_SIZE, weakestEntries } from '../lib/progress'

interface Props {
  course: Course
  title: string
  name: string
  choose: () => Entry[]
}

function Round({ course, title, name, choose }: Props) {
  // Fixed when the round opens: saving the result changes which words are due.
  const [entries] = useState(choose)
  if (entries.length === 0) return <Navigate to={`/${course.id}`} replace />
  return <Player course={course} title={title} name={name} entries={entries} createExercises={reviewExercises} />
}

/** Words that are due today. */
export function ReviewPage({ course }: { course: Course }) {
  const { key } = useLocation()
  return (
    <Round
      key={key}
      course={course}
      title="Review"
      name="review"
      choose={() =>
        dueEntries(courseProgress(progressStore.get(), course.id), courseEntries(course), new Date()).slice(0, REVIEW_SIZE)
      }
    />
  )
}

/** The weakest words learned so far, from the whole course or from one unit, whether or not they are due. */
export function PracticePage({ course }: { course: Course }) {
  const { key } = useLocation()
  const [params] = useSearchParams()
  const unit = course.units.find((u) => u.id === params.get('unit'))
  return (
    <Round
      key={key}
      course={course}
      title={unit ? `${unit.title} practice` : 'Practice'}
      name={unit ? `practice-${unit.id}` : 'practice'}
      choose={() =>
        weakestEntries(courseProgress(progressStore.get(), course.id), unit?.entries ?? courseEntries(course)).slice(0, REVIEW_SIZE)
      }
    />
  )
}
