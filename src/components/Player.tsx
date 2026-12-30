import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Course, Entry } from '../data/types'
import { saveResult } from '../hooks/useProgress'
import type { Exercise } from '../lib/exercises'
import { earnedXp } from '../lib/progress'
import { advance, startSession, type Session } from '../lib/session'
import { Bead } from './Bead'
import { ExerciseView } from './ExerciseView'
import { Summary } from './Summary'

interface Props {
  course: Course
  title: string
  lessonId?: string
  entries: Entry[]
  createExercises: () => Exercise[]
}

export function Player({ course, title, lessonId, entries, createExercises }: Props) {
  const [session, setSession] = useState<Session>(() => startSession(createExercises()))
  const [step, setStep] = useState(0)
  const [saved, setSaved] = useState(true)
  const heading = useRef<HTMLDivElement>(null)
  const current = session.queue[0]

  // The old question is gone, so move focus to the new one, unless it already put the cursor in its answer box.
  useEffect(() => {
    if (step > 0 && !heading.current?.contains(document.activeElement)) heading.current?.focus()
  }, [step])

  function finishStep(missedIds: string[], retry: boolean) {
    const next = advance(session, missedIds, retry)
    if (next.queue.length === 0) {
      setSaved(saveResult({ courseId: course.id, lessonId, entries, missed: next.missed }))
    }
    setSession(next)
    setStep(step + 1)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 pt-4">
      <h1 className="sr-only">{title}</h1>
      <div className="flex items-center gap-4">
        <Link
          to={`/${course.id}`}
          aria-label="Leave this lesson"
          className="press -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-muted"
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
      <div ref={heading} tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {current ? (
          <ExerciseView key={step} course={course} exercise={current} onDone={finishStep} />
        ) : (
          <Summary course={course} entries={entries} missed={session.missed} xp={earnedXp(session.missed)} saved={saved} />
        )}
      </div>
    </div>
  )
}
