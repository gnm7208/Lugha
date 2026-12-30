import { ArrowLeft, ArrowRight, Check, Copy, Download, PencilLine, Share2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { Button, secondary } from '../components/Button'
import { Recorder } from '../components/Recorder'
import { Term } from '../components/Term'
import { courseEntries } from '../data'
import type { Course } from '../data/types'
import { useTitle } from '../hooks/useTitle'
import { downloadFile, fileName } from '../lib/backup'
import { checksReport, setCheck, useChecks, wordKey } from '../lib/checks'
import { REPOSITORY } from '../lib/links'
import { exportRecordings, useRecordings } from '../lib/recordings'

/** GitHub refuses very long links. */
const LONGEST_ISSUE = 5000

/** For fluent speakers: go through the words, mark what is wrong, record how they sound, and send it. */
export function CheckPage({ course }: { course: Course }) {
  useTitle(`Check ${course.name} words`)
  const entries = courseEntries(course)
  const checks = useChecks()
  const recordings = useRecordings()
  const [params] = useSearchParams()
  const [index, setIndex] = useState(() => {
    const asked = entries.findIndex((entry) => entry.id === params.get('word'))
    if (asked >= 0) return asked
    return Math.max(0, entries.findIndex((entry) => !checks[wordKey(course, entry.id)]))
  })
  const [message, setMessage] = useState('')

  const entry = entries[index]
  const key = wordKey(course, entry.id)
  const check = checks[key]
  const checked = entries.filter(({ id }) => checks[wordKey(course, id)]).length
  const clips = entries.filter(({ id }) => recordings.has(wordKey(course, id))).length
  const report = checksReport(course, checks)
  const go = (to: number) => setIndex(Math.min(Math.max(to, 0), entries.length - 1))

  async function copy() {
    try {
      await navigator.clipboard.writeText(report)
      setMessage('Copied. Paste it into a message.')
    } catch {
      setMessage('Your browser blocked copying. Select the text below and copy it.')
    }
  }

  async function share() {
    try {
      await navigator.share({ text: report })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') await copy()
    }
  }

  async function saveClips() {
    try {
      downloadFile(fileName(`${course.id}-recordings`, new Date()), await exportRecordings(course))
      setMessage('Saved to your downloads. Send that file along with the corrections.')
    } catch {
      setMessage('The recordings could not be read.')
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 pt-6 pb-16">
      <BackLink to={`/${course.id}`}>Lessons</BackLink>
      <h1 className="mt-4 text-4xl font-bold">Check the {course.name} words</h1>
      <p className="mt-3 max-w-prose text-muted">
        If you speak {course.name} well, you can help here. Say which words are right, correct the others, and record
        how they sound. It all stays on this device until you send it.
      </p>

      <section aria-labelledby="word" className="mt-8 border-y border-line py-6">
        <div className="flex items-center justify-between gap-4 text-muted">
          <p className="tabular-nums">Word {index + 1} of {entries.length}</p>
          <p className="tabular-nums">{checked} checked</p>
        </div>
        <h2 id="word" className="mt-4 text-4xl font-bold break-words text-accent-text sm:text-5xl">
          <Term course={course}>{entry.term}</Term>
        </h2>
        <p className="mt-2 text-2xl">{entry.en}</p>
        {entry.note && <p className="mt-1 text-muted">{entry.note}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            aria-pressed={check?.ok === true}
            onClick={() => {
              setCheck(key, { ok: true, fix: '' })
              go(index + 1)
            }}
            className={`${secondary} aria-pressed:border-good aria-pressed:bg-good-bg`}
          >
            <Check aria-hidden className="size-5" /> It is right
          </button>
          <button
            type="button"
            aria-pressed={check?.ok === false}
            onClick={() => setCheck(key, check?.ok === false ? undefined : { ok: false, fix: '' })}
            className={`${secondary} aria-pressed:border-bad aria-pressed:bg-bad-bg`}
          >
            <PencilLine aria-hidden className="size-5" /> It needs fixing
          </button>
        </div>
        {check?.ok === false && (
          <div className="mt-5">
            <label htmlFor="fix" className="font-medium">What should it be?</label>
            <textarea
              id="fix"
              rows={2}
              value={check.fix}
              onChange={(event) => setCheck(key, { ok: false, fix: event.target.value })}
              className="mt-2 w-full rounded-xl border-2 border-edge bg-surface px-4 py-3 text-lg"
            />
          </div>
        )}
        <div className="mt-6">
          <Recorder key={key} word={key} term={entry.term} />
        </div>

        <div className="mt-4 flex justify-between gap-3">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`${secondary} disabled:opacity-45`}>
            <ArrowLeft aria-hidden className="size-5" /> Back
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === entries.length - 1}
            className={`${secondary} disabled:opacity-45`}
          >
            Next <ArrowRight aria-hidden className="size-5" />
          </button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold">Send what you have</h2>
        {checked === 0 && clips === 0 ? (
          <p className="mt-2 text-muted">Check or record a word first.</p>
        ) : (
          <>
            {checked > 0 && (
              <>
                <pre className="mt-3 max-h-60 overflow-auto rounded-xl border border-line bg-surface p-4 font-sans text-sm whitespace-pre-wrap">
                  {report}
                </pre>
                <div className="mt-4 flex flex-wrap gap-3">
                  {'share' in navigator && (
                    <Button onClick={share}>
                      <Share2 aria-hidden className="size-5" /> Share
                    </Button>
                  )}
                  <button type="button" onClick={copy} className={secondary}>
                    <Copy aria-hidden className="size-5" /> Copy
                  </button>
                  <a
                    href={`${REPOSITORY}/issues/new?${new URLSearchParams({
                      title: `${course.name} word corrections`,
                      body: report.slice(0, LONGEST_ISSUE),
                    })}`}
                    target="_blank"
                    rel="noreferrer"
                    className={secondary}
                  >
                    Post publicly on GitHub
                  </a>
                </div>
              </>
            )}
            {clips > 0 && (
              <button type="button" onClick={saveClips} className={`${secondary} mt-3`}>
                <Download aria-hidden className="size-5" /> Save {clips} {clips === 1 ? 'recording' : 'recordings'} as a file
              </button>
            )}
          </>
        )}
        <p role="status" className="mt-3 min-h-6">{message}</p>
      </section>
    </main>
  )
}
