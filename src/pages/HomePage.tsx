import { ArrowRight, Flame, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bead } from '../components/Bead'
import { Term } from '../components/Term'
import { COURSES } from '../data'
import { useNow } from '../hooks/useNow'
import { useProgress } from '../hooks/useProgress'
import { courseLessons } from '../lib/lessons'
import { courseProgress, streak } from '../lib/progress'

export function HomePage() {
  const progress = useProgress()
  const days = streak(progress.xpByDay, useNow())
  return (
    <main className="mx-auto max-w-3xl px-5 pt-10 pb-16 sm:pt-16">
      <div className="flex items-center gap-3">
        <p className="mr-auto text-xl font-bold">Lugha</p>
        {days > 0 && (
          <Link to="/progress" className="press hover-tint flex min-h-11 items-center gap-1.5 rounded-full px-3 font-semibold">
            <Flame aria-hidden className="size-5 fill-bead" />
            {days}-day streak
          </Link>
        )}
        <Link to="/settings" aria-label="Settings" className="press hover-tint -mr-2 grid size-11 place-items-center rounded-full text-muted">
          <Settings aria-hidden />
        </Link>
      </div>
      <h1 className="mt-10 text-4xl leading-tight font-bold sm:text-5xl">Which language will you learn?</h1>
      <ul className="mt-8 border-t border-line">
        {COURSES.map((course) => {
          const lessons = courseLessons(course)
          const done = courseProgress(progress, course.id).done.length
          return (
            <li key={course.id} data-course={course.id} className="border-b border-line">
              <Link to={`/${course.id}`} className="press group flex items-center gap-4 py-6">
                <span className="min-w-0 flex-1">
                  <Term course={course} className="block text-3xl font-bold text-accent-text sm:text-4xl">
                    {course.autonym}
                  </Term>
                  <span className="mt-1 block text-muted">
                    {course.name}, {course.region}
                  </span>
                  <span className="strand mt-4 flex max-w-md justify-between" aria-hidden>
                    {lessons.map((lesson, i) => (
                      <Bead key={lesson.id} filled={i < done} />
                    ))}
                  </span>
                  <span className="mt-2 block text-sm text-muted">
                    {done} of {lessons.length} lessons done
                  </span>
                </span>
                <ArrowRight aria-hidden className="nudge size-6 shrink-0 text-accent-text" />
              </Link>
            </li>
          )
        })}
      </ul>
      <nav aria-label="More" className="mt-8 flex flex-wrap gap-x-8">
        {[
          ['/progress', 'Your progress'],
          ['/settings', 'Settings'],
          ['/about', 'About'],
        ].map(([to, label]) => (
          <Link key={to} to={to} className="flex min-h-11 items-center font-medium text-muted underline underline-offset-4">
            {label}
          </Link>
        ))}
      </nav>
    </main>
  )
}
