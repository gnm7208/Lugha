import { Check, Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { primary } from '../components/Button'
import { Term } from '../components/Term'
import { COURSES, courseEntries } from '../data'
import { useNow } from '../hooks/useNow'
import { useProgress } from '../hooks/useProgress'
import { useTitle } from '../hooks/useTitle'
import { courseLessons } from '../lib/lessons'
import { addDays, courseProgress, dayKey, dueEntries, longestStreak, streak } from '../lib/progress'
import { useSettings } from '../lib/settings'

/** Reviews passed in a row before a word counts as well known: by then it lasts a week. */
const STRONG = 3

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export function ProgressPage() {
  useTitle('Your progress')
  const progress = useProgress()
  const { dailyGoal } = useSettings()
  const now = useNow()
  const { xpByDay } = progress
  const total = Object.values(xpByDay).reduce((sum, xp) => sum + xp, 0)
  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6))
  const started = COURSES.filter((course) => progress.courses[course.id])

  return (
    <main className="mx-auto max-w-3xl px-5 pt-6 pb-16">
      <BackLink to="/">All languages</BackLink>
      <h1 className="mt-4 text-4xl font-bold">Your progress</h1>
      {total === 0 && started.length === 0 ? (
        <>
          <p className="mt-3 text-lg text-muted">Nothing here yet. Finish a lesson and it will show up.</p>
          <Link to="/" className={`${primary} mt-6`}>Choose a language</Link>
        </>
      ) : (
        <>
          <p className="mt-3 flex items-center gap-2 text-xl font-semibold">
            <Flame aria-hidden className="size-6 fill-bead" /> {plural(streak(xpByDay, now), 'day')} in a row
          </p>
          <p className="mt-1 text-muted">
            Your best is {plural(longestStreak(xpByDay), 'day')}. You have earned {plural(total, 'point')} over{' '}
            {plural(Object.keys(xpByDay).length, 'day')}.
          </p>

          <section className="mt-10">
            <h2 className="text-2xl font-bold">Last seven days</h2>
            <ol className="strand mt-5 flex justify-between text-center before:top-5! sm:before:top-6!">
              {week.map((day) => {
                const xp = xpByDay[dayKey(day)] ?? 0
                const met = xp >= dailyGoal
                return (
                  <li key={dayKey(day)} className="w-10 sm:w-12">
                    <span
                      className={`mx-auto grid size-10 place-items-center rounded-full border-4 text-[#16202e] sm:size-12 ${
                        met ? 'border-accent bg-bead' : xp > 0 ? 'border-bead bg-surface' : 'border-line bg-page'
                      }`}
                    >
                      {met && <Check aria-hidden strokeWidth={3} className="size-5" />}
                    </span>
                    <span className="mt-2 block text-sm text-muted">
                      <span aria-hidden>{day.toLocaleDateString('en', { weekday: 'short' })}</span>
                      <span className="sr-only">{day.toLocaleDateString('en', { weekday: 'long' })}</span>
                    </span>
                    <span className="block font-semibold tabular-nums">
                      {xp}
                      <span className="sr-only"> points{met ? ', goal met' : ''}</span>
                    </span>
                  </li>
                )
              })}
            </ol>
            <p className="mt-4 text-muted">A tick means you reached your goal of {dailyGoal} points that day.</p>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold">Languages</h2>
            <ul className="mt-3 border-t border-line">
              {started.map((course) => {
                const mine = courseProgress(progress, course.id)
                const entries = courseEntries(course)
                const learned = entries.filter(({ id }) => mine.words[id])
                const strong = learned.filter(({ id }) => mine.words[id].box >= STRONG).length
                const due = dueEntries(mine, entries, now).length
                return (
                  <li key={course.id} data-course={course.id} className="border-b border-line py-5">
                    <h3 className="text-2xl font-bold">
                      <Link to={`/${course.id}`} className="text-accent-text">
                        <Term course={course}>{course.autonym}</Term>
                      </Link>
                    </h3>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                      {[
                        ['Lessons done', `${mine.done.length} of ${courseLessons(course).length}`],
                        ['Words learned', `${learned.length} of ${entries.length}`],
                        ['Known well', String(strong)],
                        ['Due now', String(due)],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-sm text-muted">{label}</dt>
                          <dd className="text-lg font-semibold tabular-nums">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}
    </main>
  )
}
