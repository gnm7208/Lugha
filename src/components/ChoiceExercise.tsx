import { Check, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Course, Entry } from '../data/types'
import { wordKey } from '../lib/checks'
import type { Exercise } from '../lib/exercises'
import { secondary } from './Button'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { SpeakButton } from './SpeakButton'
import { Term } from './Term'

interface Props {
  course: Course
  exercise: Extract<Exercise, { type: 'meaning' | 'term' | 'listen' }>
  onDone: OnDone
}

export function ChoiceExercise({ course, exercise, onDone }: Props) {
  const { entry, options } = exercise
  // Someone in a quiet room, or who cannot hear it, can read the word instead.
  const [reading, setReading] = useState(false)
  const type = reading ? 'meaning' : exercise.type
  const [picked, setPicked] = useState<Entry>()
  const correct = picked?.id === entry.id
  const text = (option: Entry) => (type === 'term' ? <Term course={course}>{option.term}</Term> : option.en)

  useEffect(() => {
    function press(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const option = options[Number(event.key) - 1]
      if (option) setPicked((before) => before ?? option)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [options])

  return (
    <>
      <div className="py-8 sm:pt-[12vh]">
        <h2 className="text-lg font-medium text-muted">
          {type === 'meaning' && 'What does this mean?'}
          {type === 'term' && `How do you say this in ${course.name}?`}
          {type === 'listen' && 'What did you hear?'}
        </h2>
        {type === 'listen' ? (
          <div className="mt-4">
            <SpeakButton word={wordKey(course, entry.id)} label="Play the word again" autoPlay large />
          </div>
        ) : (
          <p className="mt-2 text-4xl font-bold break-words sm:text-5xl">
            {type === 'meaning' ? <Term course={course} className="text-accent-text">{entry.term}</Term> : entry.en}
          </p>
        )}
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {options.map((option, i) => {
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
                  data-key={i + 1}
                  aria-keyshortcuts={String(i + 1)}
                  className={`press hover-edge key-hint flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-5 py-3 text-left text-lg font-semibold ${state}`}
                >
                  <span className="flex-1">{text(option)}</span>
                  {picked && option.id === entry.id && <Check aria-hidden strokeWidth={3} className="shrink-0 text-good" />}
                  {picked && !correct && option.id === picked.id && (
                    <X aria-hidden strokeWidth={3} className="shrink-0 text-bad" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <Footer
        verdict={
          picked && {
            correct,
            children:
              type === 'listen' ? (
                <p>
                  <Term course={course} className="font-semibold">{entry.term}</Term> means {entry.en}
                </p>
              ) : (
                !correct && <p>Answer: {text(entry)}</p>
              ),
          }
        }
        onContinue={() => onDone(correct ? [] : [entry.id], !correct)}
      >
        {type === 'listen' && (
          <button type="button" onClick={() => setReading(true)} className={`${secondary} flex-auto`}>
            I can't listen now
          </button>
        )}
      </Footer>
    </>
  )
}
