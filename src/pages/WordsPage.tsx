import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Term } from '../components/Term'
import { SOURCES } from '../data/sources'
import type { Course, SourceId } from '../data/types'
import { useTitle } from '../hooks/useTitle'
import { withoutMarks } from '../lib/text'

export function WordsPage({ course }: { course: Course }) {
  useTitle(`${course.name} words`)
  const [query, setQuery] = useState('')
  const wanted = withoutMarks(query)
  const units = course.units
    .map((unit) => ({
      ...unit,
      entries: unit.entries.filter((entry) =>
        [entry.term, entry.en, ...(entry.alt ?? [])].some((text) => withoutMarks(text).includes(wanted)),
      ),
    }))
    .filter((unit) => unit.entries.length > 0)
  const used = [...new Set(course.units.flatMap((u) => u.entries.flatMap((e) => e.sources)))] as SourceId[]

  return (
    <main className="mx-auto max-w-3xl px-5 pt-6 pb-16">
      <Link to={`/${course.id}`} className="inline-flex min-h-11 items-center gap-2 font-medium text-muted">
        <ArrowLeft aria-hidden className="size-5" /> Lessons
      </Link>
      <h1 className="mt-4 text-4xl font-bold">
        <Term course={course} className="text-accent-text">{course.autonym}</Term> words
      </h1>
      <label htmlFor="search" className="mt-6 block font-medium">
        Search in English or {course.name}
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mt-2 h-12 w-full rounded-xl border-2 border-edge bg-surface px-4 text-lg"
      />
      {units.length === 0 && (
        <p role="status" className="mt-8 text-muted">
          No word matches “{query}”. Try a shorter part of it.
        </p>
      )}
      {units.map((unit) => (
        <section key={unit.id} aria-labelledby={`unit-${unit.id}`} className="mt-10">
          <h2 id={`unit-${unit.id}`} className="text-2xl font-bold">{unit.title}</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {unit.entries.map((entry) => (
              <div key={entry.id} className="grid gap-x-6 py-3 sm:grid-cols-2">
                <dt className="text-lg font-semibold">
                  <Term course={course}>{entry.term}</Term>
                  {entry.alt && (
                    <span className="block text-sm font-normal text-muted">
                      also <Term course={course}>{entry.alt.join(', ')}</Term>
                    </span>
                  )}
                </dt>
                <dd>
                  {entry.en}
                  {entry.note && <span className="block text-sm">{entry.note}</span>}
                  <span className="block text-sm text-muted">
                    Source: {entry.sources.map((s) => SOURCES[s].label).join(', ')}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <section className="mt-12">
        <h2 className="text-xl font-bold">Where these words come from</h2>
        <ul className="mt-2 space-y-1">
          {used.map((id) => (
            <li key={id}>
              <a href={SOURCES[id].url} className="text-accent-text underline underline-offset-4">{SOURCES[id].label}</a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
