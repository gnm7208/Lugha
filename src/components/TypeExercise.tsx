import { useRef, useState } from 'react'
import type { Course, Entry } from '../data/types'
import { gradeTyped, type Grade } from '../lib/text'
import { Button, secondary } from './Button'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { Term } from './Term'

export function TypeExercise({ course, entry, onDone }: { course: Course; entry: Entry; onDone: OnDone }) {
  const [answer, setAnswer] = useState('')
  const [grade, setGrade] = useState<Grade>()
  const input = useRef<HTMLInputElement>(null)

  function insert(letter: string) {
    const field = input.current
    if (!field) return
    const start = field.selectionStart ?? answer.length
    const end = field.selectionEnd ?? start
    field.focus()
    field.setRangeText(letter, start, end, 'end')
    setAnswer(field.value)
  }

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (!grade && answer.trim()) setGrade(gradeTyped(answer, entry))
      }}
    >
      <div className="py-8 sm:pt-[12vh]">
        <h2 className="text-lg font-medium text-muted">
          <label htmlFor="answer">Type this in {course.name}</label>
        </h2>
        <p id="prompt" className="mt-2 text-4xl font-bold sm:text-5xl">{entry.en}</p>
        <input
          ref={input}
          id="answer"
          aria-describedby="prompt"
          lang={course.lang}
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          readOnly={grade !== undefined}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          className="mt-8 h-16 w-full rounded-2xl border-2 border-edge bg-surface px-5 text-2xl font-semibold"
        />
        <div className="mt-3 flex gap-2">
          {course.extraKeys.map((letter) => (
            <button
              key={letter}
              type="button"
              disabled={grade !== undefined}
              aria-label={letter === "'" ? 'Insert apostrophe' : `Insert ${letter}`}
              onClick={() => insert(letter)}
              className="press hover-edge grid size-12 place-items-center rounded-xl border-2 border-line bg-surface text-xl font-semibold"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
      <Footer
        verdict={
          grade && {
            correct: grade !== 'wrong',
            children: grade !== 'exact' && (
              <p>
                {grade === 'spelling' ? 'Its full spelling is ' : 'Answer: '}
                <Term course={course} className="font-semibold">{entry.term}</Term>
              </p>
            ),
          }
        }
        onContinue={() => onDone(grade === 'wrong' ? [entry.id] : [], grade === 'wrong')}
      >
        <button type="button" onClick={() => setGrade('wrong')} className={`${secondary} flex-auto sm:flex-none`}>
          I don't know
        </button>
        <Button type="submit" disabled={!answer.trim()} className="flex-auto sm:w-40 sm:flex-none">Check</Button>
      </Footer>
    </form>
  )
}
