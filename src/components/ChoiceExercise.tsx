import { useState } from 'react'
import type { Course, Entry } from '../data/types'
import type { Exercise } from '../lib/exercises'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { Term } from './Term'

interface Props {
  course: Course
  exercise: Extract<Exercise, { type: 'meaning' | 'term' }>
  onDone: OnDone
}

export function ChoiceExercise({ course, exercise, onDone }: Props) {
  const { entry, options, type } = exercise
  const [picked, setPicked] = useState<Entry>()
  const correct = picked?.id === entry.id
  const text = (option: Entry) => (type === 'meaning' ? option.en : <Term course={course}>{option.term}</Term>)

  return (
    <>
      <div className="py-8">
        <h2 className="text-lg font-medium text-muted">
          {type === 'meaning' ? 'What does this mean?' : `How do you say this in ${course.name}?`}
        </h2>
        <p className="mt-2 text-4xl font-bold break-words sm:text-5xl">
          {type === 'meaning' ? <Term course={course} className="text-accent-text">{entry.term}</Term> : entry.en}
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {options.map((option) => {
            const state =
              picked && option.id === entry.id
                ? 'border-good bg-good-bg'
                : picked?.id === option.id
                  ? 'border-bad bg-bad-bg'
                  : 'border-line bg-surface'
            return (
              <li key={option.id}>
                <button
                  type="button"
                  disabled={picked !== undefined}
                  onClick={() => setPicked(option)}
                  className={`press min-h-16 w-full rounded-2xl border-2 px-5 py-3 text-left text-lg font-semibold ${state}`}
                >
                  {text(option)}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <Footer
        verdict={picked && { correct, children: !correct && <p>Answer: {text(entry)}</p> }}
        onContinue={() => onDone(correct ? [] : [entry.id], !correct)}
      />
    </>
  )
}
