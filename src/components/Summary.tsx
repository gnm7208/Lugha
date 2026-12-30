import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Course, Entry } from '../data/types'
import { useProgress } from '../hooks/useProgress'
import { nextLesson } from '../lib/lessons'
import { courseProgress } from '../lib/progress'
import { primary, secondary } from './Button'
import { Term } from './Term'

interface Props {
  course: Course
  lessonId?: string
  entries: Entry[]
  missed: string[]
  xp: number
  saved: boolean
}

export function Summary({ course, lessonId, entries, missed, xp, saved }: Props) {
  const { done } = courseProgress(useProgress(), course.id)
  // After a review the learner picks what to do; after a lesson the obvious step is the next one.
  const next = lessonId ? nextLesson(course, done, lessonId) : undefined
  return (
    <div className="flex flex-1 flex-col py-10 sm:pt-[10vh]">
      <div className="strand flex max-w-md justify-between" aria-hidden>
        {entries.map((entry, i) => (
          <span
            key={entry.id}
            style={{ transitionDelay: `${i * 70}ms` }}
            className={`slide-on grid size-12 place-items-center rounded-full border-4 ${
              missed.includes(entry.id) ? 'border-line bg-surface text-muted' : 'border-accent bg-bead text-[#16202e]'
            }`}
          >
            {missed.includes(entry.id) ? <RotateCcw className="size-5" /> : <Check strokeWidth={3} className="size-5" />}
          </span>
        ))}
      </div>
      <h2 className="mt-8 text-4xl font-bold sm:text-5xl">{missed.length === 0 ? 'No mistakes' : lessonId ? 'Lesson done' : 'Review done'}</h2>
      <p className="mt-2 text-lg text-muted">You earned {xp} points.</p>
      {!saved && (
        <p role="alert" className="mt-4 rounded-xl bg-bad-bg p-4 text-bad">
          Your browser would not save this lesson. Check that private browsing is off and storage is not full.
        </p>
      )}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
            <span>
              <Term course={course} className="text-lg font-semibold">{entry.term}</Term>
              <span className="ml-3 text-muted">{entry.en}</span>
            </span>
            {missed.includes(entry.id) && <span className="text-sm font-medium text-bad">Practise again today</span>}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {next && (
          <Link to={`/${course.id}/lesson/${next.id}`} className={primary}>
            Next: {next.unit.title} {next.number} <ArrowRight aria-hidden className="size-5" />
          </Link>
        )}
        <Link to={`/${course.id}`} className={next ? secondary : primary}>
          Back to lessons
        </Link>
      </div>
    </div>
  )
}
