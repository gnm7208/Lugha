import { Link } from 'react-router-dom'
import type { Course, Entry } from '../data/types'
import { primary } from './Button'
import { Term } from './Term'

interface Props {
  course: Course
  entries: Entry[]
  missed: string[]
  xp: number
  saved: boolean
}

export function Summary({ course, entries, missed, xp, saved }: Props) {
  return (
    <div className="enter flex flex-1 flex-col py-10">
      <h2 className="text-4xl font-bold">{missed.length === 0 ? 'No mistakes' : 'Lesson done'}</h2>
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
      <Link to={`/${course.id}`} className={`${primary} mt-8 self-stretch sm:self-start`}>
        Back to lessons
      </Link>
    </div>
  )
}
