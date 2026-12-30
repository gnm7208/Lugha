import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { Pills } from '../components/Pills'
import { SpeakButton } from '../components/SpeakButton'
import { Strength } from '../components/Strength'
import { Term } from '../components/Term'
import { SOURCES } from '../data/sources'
import type { Course, Entry, SourceId } from '../data/types'
import { useNow } from '../hooks/useNow'
import { useProgress } from '../hooks/useProgress'
import { useTitle } from '../hooks/useTitle'
import { wordKey } from '../lib/checks'
import { courseProgress, dayKey } from '../lib/progress'
import { withoutMarks } from '../lib/text'

type Filter = 'all' | 'learned' | 'due' | 'new'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'learned', label: 'Learned' },
  { value: 'due', label: 'Due now' },
  { value: 'new', label: 'Not learned yet' },
]

export function WordsPage({ course }: { course: Course }) {
  useTitle(`${course.name} words`)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const { words } = courseProgress(useProgress(), course.id)
  const today = dayKey(useNow())
  const wanted = withoutMarks(query)

  const matches = (entry: Entry) => {
    const state = words[entry.id]
    if (filter === 'learned' && !state) return false
    if (filter === 'new' && state) return false
    if (filter === 'due' && !(state && state.due <= today)) return false
    return [entry.term, entry.en, ...(entry.alt ?? [])].some((text) => withoutMarks(text).includes(wanted))
  }
  const units = course.units
    .map((unit) => ({ ...unit, entries: unit.entries.filter(matches) }))
    .filter((unit) => unit.entries.length > 0)
  const count = units.reduce((sum, unit) => sum + unit.entries.length, 0)
  const used = [...new Set(course.units.flatMap((u) => u.entries.flatMap((e) => e.sources)))] as SourceId[]

  return (
    <main className="mx-auto max-w-3xl px-5 pt-6 pb-16">
      <BackLink to={`/${course.id}`}>Lessons</BackLink>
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
        className="mt-2 mb-4 h-12 w-full rounded-xl border-2 border-edge bg-surface px-4 text-lg"
      />
      <Pills legend="Which words to show" hideLegend name="filter" value={filter} options={FILTERS} onChange={setFilter} />
      <p role="status" className="mt-4 text-muted">
        {count > 0
          ? `${count} ${count === 1 ? 'word' : 'words'}`
          : query
            ? `No word matches “${query}”. Try a shorter part of it, or show all words.`
            : filter === 'learned'
              ? 'No words yet. Finish a lesson and its words appear here.'
              : filter === 'due'
                ? 'Nothing is due now.'
                : 'You have learned every word.'}
      </p>
      {units.map((unit) => (
        <section key={unit.id} aria-labelledby={`unit-${unit.id}`} className="mt-8">
          <h2 id={`unit-${unit.id}`} className="text-2xl font-bold">{unit.title}</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {unit.entries.map((entry) => (
              <div key={entry.id} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-2">
                <dt className="text-lg font-semibold">
                  <Term course={course}>{entry.term}</Term>
                  {entry.alt && (
                    <span className="block text-sm font-normal text-muted">
                      also <Term course={course}>{entry.alt.join(', ')}</Term>
                    </span>
                  )}
                  {words[entry.id] && (
                    <span className="mt-1 flex items-center gap-3 text-sm font-normal text-muted">
                      <Strength state={words[entry.id]} />
                      {words[entry.id].due <= today && 'Due now'}
                    </span>
                  )}
                </dt>
                <dd>
                  {entry.en}
                  {entry.note && <span className="block text-sm">{entry.note}</span>}
                  <span className="block text-sm text-muted">
                    Source: {entry.sources.map((s) => SOURCES[s].label).join(', ')}.{' '}
                    <Link
                      to={`/${course.id}/check?word=${entry.id}`}
                      aria-label={`Correct ${entry.term}`}
                      className="inline-block py-1 underline underline-offset-4"
                    >
                      Correct it
                    </Link>
                  </span>
                  <SpeakButton word={wordKey(course, entry.id)} label={`Play ${entry.term}`} />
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
