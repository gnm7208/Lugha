import { ArrowRight, Check, Flame, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { courseEntries } from '../data'
import type { Course, Entry } from '../data/types'
import { useNow } from '../hooks/useNow'
import { useProgress } from '../hooks/useProgress'
import { wordKey } from '../lib/checks'
import { nextLesson } from '../lib/lessons'
import { courseProgress, dayKey, dueEntries, streak } from '../lib/progress'
import { useSettings } from '../lib/settings'
import { primary, secondary } from './Button'
import { SpeakButton } from './SpeakButton'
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
  const progress = useProgress()
  const { dailyGoal } = useSettings()
  const now = useNow()
  const mine = courseProgress(progress, course.id)
  // After a review the learner picks what to do; after a lesson the obvious step is the next one.
  const next = lessonId ? nextLesson(course, mine.done, lessonId) : undefined
  const due = lessonId ? 0 : dueEntries(mine, courseEntries(course), now).length
  const today = progress.xpByDay[dayKey(now)] ?? 0
  const days = streak(progress.xpByDay, now)
  const title = missed.length === 0 ? 'No mistakes' : lessonId ? 'Lesson done' : 'Review done'

  return (
    <div className="flex flex-1 flex-col py-10 sm:pt-[10vh]">
      <div className="strand flex max-w-md justify-between" aria-hidden>
        {entries.map((entry, i) => (
          <span
            key={entry.id}
            style={{ transitionDelay: `${i * 70}ms` }}
            className={`slide-on grid place-items-center rounded-full border-4 ${entries.length > 5 ? 'size-7 border-3' : 'size-12'} ${
              missed.includes(entry.id) ? 'border-line bg-surface text-muted' : 'border-accent bg-bead text-[#16202e]'
            }`}
          >
            {missed.includes(entry.id) ? (
              <RotateCcw className={entries.length > 5 ? 'size-3' : 'size-5'} />
            ) : (
              <Check strokeWidth={3} className={entries.length > 5 ? 'size-3.5' : 'size-5'} />
            )}
          </span>
        ))}
      </div>
      <h2 className="mt-8 text-4xl font-bold sm:text-5xl">{title}</h2>
      <p className="mt-2 text-lg text-muted">You earned {xp} points.</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 text-lg">
        <span>{today >= dailyGoal ? `Daily goal met, with ${today} points` : `${today} of ${dailyGoal} points today`}</span>
        <span className="flex items-center gap-1">
          <Flame aria-hidden className="size-5 fill-bead" /> {days}-day streak
        </span>
      </p>
      {lessonId && !next && (
        <p className="mt-4 text-lg font-semibold">
          That was the last {course.name} lesson. Your words will come back for review as they fade.
        </p>
      )}
      {!saved && (
        <p role="alert" className="mt-4 rounded-xl bg-bad-bg p-4 text-bad">
          Your browser would not save this lesson. Check that private browsing is off and storage is not full.
        </p>
      )}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-x-6 py-3">
            <span>
              <Term course={course} className="text-lg font-semibold">{entry.term}</Term>
              <span className="ml-3 text-muted">{entry.en}</span>
            </span>
            {missed.includes(entry.id) && <span className="text-sm font-medium text-bad">Practise again today</span>}
            <SpeakButton word={wordKey(course, entry.id)} label={`Play ${entry.term}`} />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {next && (
          <Link to={`/${course.id}/lesson/${next.id}`} className={primary}>
            Next: {next.unit.title} {next.number} <ArrowRight aria-hidden className="size-5" />
          </Link>
        )}
        {due > 0 && (
          <Link to={`/${course.id}/review`} className={primary}>
            Review {due} more <ArrowRight aria-hidden className="size-5" />
          </Link>
        )}
        <Link to={`/${course.id}`} className={next || due > 0 ? secondary : primary}>
          Back to lessons
        </Link>
      </div>
    </div>
  )
}
