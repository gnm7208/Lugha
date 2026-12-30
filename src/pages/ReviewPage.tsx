import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Player } from '../components/Player'
import { courseEntries } from '../data'
import type { Course } from '../data/types'
import { useProgress } from '../hooks/useProgress'
import { reviewExercises } from '../lib/exercises'
import { courseProgress, dueEntries, REVIEW_SIZE } from '../lib/progress'

export function ReviewPage({ course }: { course: Course }) {
  const progress = useProgress()
  // Fixed when the review opens: saving the result empties the live list.
  const [entries] = useState(() =>
    dueEntries(courseProgress(progress, course.id), courseEntries(course), new Date()).slice(0, REVIEW_SIZE),
  )
  if (entries.length === 0) return <Navigate to={`/${course.id}`} replace />
  return (
    <Player
      course={course}
      title="Review"
      entries={entries}
      createExercises={() => reviewExercises(course, entries)}
    />
  )
}
