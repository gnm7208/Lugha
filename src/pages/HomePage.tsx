import { ArrowRight, Flame } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bead } from '../components/Bead'
import { Term } from '../components/Term'
import { COURSES } from '../data'
import { useProgress } from '../hooks/useProgress'
import { courseLessons } from '../lib/lessons'
import { courseProgress, streak } from '../lib/progress'

export function HomePage() {
  const progress = useProgress()
  const [now] = useState(() => new Date())
  const days = streak(progress.xpByDay, now)
  return (
    <main className="mx-auto max-w-3xl px-5 pt-10 pb-16 sm:pt-16">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xl font-bold">Lugha</p>
        {days > 0 && (
          <p className="flex items-center gap-1.5 font-semibold">
            <Flame aria-hidden className="size-5 fill-bead" />
            {days}-day streak
          </p>
        )}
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
    </main>
  )
}
