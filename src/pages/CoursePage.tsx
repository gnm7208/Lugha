import { ArrowLeft, ArrowRight, BookOpen, Check, Flame, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { primary, secondary } from '../components/Button'
import { Term } from '../components/Term'
import { courseEntries } from '../data'
import type { Course } from '../data/types'
import { useProgress } from '../hooks/useProgress'
import { useTitle } from '../hooks/useTitle'
import { nextLesson, unitLessons } from '../lib/lessons'
import { courseProgress, DAILY_GOAL, dayKey, dueEntries, streak } from '../lib/progress'

export function CoursePage({ course }: { course: Course }) {
  useTitle(course.name)
  const progress = useProgress()
  const [now] = useState(() => new Date())
  const mine = courseProgress(progress, course.id)
  const next = nextLesson(course, mine.done)
  const due = dueEntries(mine, courseEntries(course), now).length
  const today = progress.xpByDay[dayKey(now)] ?? 0
  const days = streak(progress.xpByDay, now)

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 pb-16">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-medium text-muted">
        <ArrowLeft aria-hidden className="size-5" /> All languages
      </Link>
      <div className="mt-4 gap-14 lg:grid lg:grid-cols-[19rem_1fr]">
        <header className="lg:sticky lg:top-8 lg:self-start">
          <h1 className="text-4xl font-bold text-accent-text sm:text-5xl">
            <Term course={course}>{course.autonym}</Term>
          </h1>
          <dl className="mt-5 flex gap-8">
            <div>
              <dt className="text-sm text-muted">Today</dt>
              <dd className="text-xl font-bold tabular-nums">
                {today}{' '}
                <span className="text-base font-medium text-muted">
                  {today >= DAILY_GOAL ? 'points, goal met' : `of ${DAILY_GOAL} points`}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Streak</dt>
              <dd className="flex items-center gap-1 text-xl font-bold tabular-nums">
                {days > 0 && <Flame aria-hidden className="size-5 fill-bead" />}
                {days} <span className="text-base font-medium text-muted">{days === 1 ? 'day' : 'days'}</span>
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3 lg:flex-col lg:items-stretch">
            {next && (
              <Link to={`lesson/${next.id}`} className={`${primary} w-full`}>
                {mine.done.length === 0 ? 'Start' : 'Continue'}: {next.unit.title} {next.number}
                <ArrowRight aria-hidden className="size-5" />
              </Link>
            )}
            {!next && due === 0 && (
              <p className="font-medium">You finished every lesson. Words will come back here for review.</p>
            )}
            {due > 0 && (
              <Link to="review" className={`${next ? secondary : primary} flex-auto lg:flex-none`}>
                <RotateCcw aria-hidden className="size-5" /> Review {due} {due === 1 ? 'word' : 'words'}
              </Link>
            )}
            <Link to="words" className={`${secondary} flex-auto lg:flex-none`}>
              <BookOpen aria-hidden className="size-5" /> Word list
            </Link>
          </div>
          {!course.reviewed && (
            <p className="mt-6 max-w-prose text-sm text-muted">
              These words come from published sources. A fluent speaker has not checked them yet.
            </p>
          )}
        </header>
        <main className="mt-10 lg:mt-0">
          <ol>
            {course.units.map((unit) => (
              <li key={unit.id} className="border-t border-line py-6">
                <h2 className="text-2xl font-bold">{unit.title}</h2>
                <p className="mt-1 truncate text-muted">
                  <Term course={course}>{unit.entries.slice(0, 5).map((e) => e.term.replace(/[?!]$/, '')).join(', ')}</Term>
                </p>
                <ol className="strand mt-4 inline-flex gap-5">
                  {unitLessons(unit).map((lesson) => {
                    const done = mine.done.includes(lesson.id)
                    const isNext = lesson.id === next?.id
                    const look = done
                      ? 'border-accent bg-bead text-[#16202e]'
                      : isNext
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-surface text-ink'
                    return (
                      <li key={lesson.id} className="flex">
                        <Link
                          to={`lesson/${lesson.id}`}
                          aria-label={`${unit.title}, lesson ${lesson.number}${done ? ', done' : isNext ? ', next' : ''}`}
                          className={`press ${isNext ? 'hover-deepen' : 'hover-edge'} flex h-14 items-center justify-center rounded-full border-4 text-lg font-bold ${isNext ? 'px-6' : 'w-14'} ${look}`}
                        >
                          {done ? <Check aria-hidden strokeWidth={3} /> : isNext ? (mine.done.length === 0 ? 'Start' : 'Next') : lesson.number}
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              </li>
            ))}
          </ol>
        </main>
      </div>
    </div>
  )
}
