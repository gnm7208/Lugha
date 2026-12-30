import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Course, Entry } from '../data/types'
import { saveResult } from '../hooks/useProgress'
import { useTitle } from '../hooks/useTitle'
import { wordKey } from '../lib/checks'
import type { Exercise, Preferences } from '../lib/exercises'
import { earnedXp } from '../lib/progress'
import { recordedKeys } from '../lib/recordings'
import { advance, startSession, type Session } from '../lib/session'
import { settingsStore } from '../lib/settings'
import { playSound } from '../lib/sound'
import { dropUnfinished, keepUnfinished, restoreUnfinished, unfinishedKey } from '../lib/unfinished'
import { Bead } from './Bead'
import { ExerciseView } from './ExerciseView'
import { Summary } from './Summary'

interface Props {
  course: Course
  title: string
  /** Tells this lesson, review or practice apart from others in the same course. */
  name: string
  lessonId?: string
  entries: Entry[]
  createExercises: (course: Course, entries: Entry[], preferences: Preferences) => Exercise[]
}

interface Run {
  entries: Entry[]
  session: Session
  resumed: boolean
}

export function Player({ course, title, name, lessonId, entries, createExercises }: Props) {
  const key = unfinishedKey(course.id, name)

  function begin(from: Entry[]): Run {
    const preferences = {
      typing: settingsStore.get().typing,
      recorded: (entry: Entry) => recordedKeys().has(wordKey(course, entry.id)),
    }
    return { entries: from, session: startSession(createExercises(course, from, preferences)), resumed: false }
  }

  const [run, setRun] = useState<Run>(() => {
    const unfinished = restoreUnfinished(course, key)
    return unfinished ? { ...unfinished, resumed: true } : begin(entries)
  })
  const [step, setStep] = useState(0)
  const [saved, setSaved] = useState(true)
  const heading = useRef<HTMLDivElement>(null)
  const { session } = run
  const current = session.queue[0]
  useTitle(`${title}, ${course.name}`)

  // The old question is gone, so move focus to the new one, unless it already put the cursor in its answer box.
  useEffect(() => {
    if (!heading.current?.contains(document.activeElement)) heading.current?.focus()
  }, [step])

  function finishStep(missedIds: string[], retry: boolean) {
    const next = advance(session, missedIds, retry)
    if (next.queue.length > 0) {
      keepUnfinished(key, { entries: run.entries, session: next })
    } else {
      dropUnfinished(key)
      setSaved(saveResult({ courseId: course.id, lessonId, entries: run.entries, missed: next.missed }))
      playSound('done')
    }
    setRun({ ...run, session: next })
    setStep(step + 1)
  }

  function startOver() {
    dropUnfinished(key)
    setRun(begin(run.entries))
    setStep(step + 1)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 pt-4">
      <h1 className="sr-only">{title}</h1>
      <div className="flex items-center gap-4">
        <Link
          to={`/${course.id}`}
          aria-label="Back to lessons"
          className="press hover-tint -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-muted"
        >
          <X aria-hidden />
        </Link>
        <div
          role="progressbar"
          aria-label="Lesson progress"
          aria-valuemin={0}
          aria-valuemax={session.total}
          aria-valuenow={session.completed}
          className="strand flex flex-1 justify-between"
        >
          {Array.from({ length: session.total }, (_, i) => (
            <Bead key={i} filled={i < session.completed} />
          ))}
        </div>
      </div>
      {run.resumed && step === 0 && (
        <p role="status" className="mt-4 flex flex-wrap items-center gap-x-3 text-muted">
          You are back where you left off.
          <button type="button" onClick={startOver} className="min-h-11 font-semibold text-accent-text underline underline-offset-4">
            Start over
          </button>
        </p>
      )}
      <div ref={heading} tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {current ? (
          <ExerciseView key={step} course={course} exercise={current} onDone={finishStep} />
        ) : (
          <Summary
            course={course}
            lessonId={lessonId}
            entries={run.entries}
            missed={session.missed}
            xp={earnedXp(session.missed)}
            saved={saved}
          />
        )}
      </div>
    </div>
  )
}
