import { useState } from 'react'
import type { Course } from '../data/types'
import type { Exercise } from '../lib/exercises'
import { normalize, words } from '../lib/text'
import { Button, secondary } from './Button'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { Term } from './Term'

interface Props {
  course: Course
  exercise: Extract<Exercise, { type: 'build' }>
  onDone: OnDone
}

const tile = 'press hover-edge min-h-12 rounded-xl border-2 border-line bg-surface px-4 text-lg font-semibold'

export function BuildExercise({ course, exercise, onDone }: Props) {
  const { entry, tiles } = exercise
  // Positions, not words: a phrase may use the same word twice.
  const [placed, setPlaced] = useState<number[]>([])
  const [correct, setCorrect] = useState<boolean>()
  const checked = correct !== undefined

  function check() {
    const answer = placed.map((i) => tiles[i]).join(' ')
    setCorrect(normalize(answer) === normalize(words(entry.term).join(' ')))
  }

  return (
    <>
      <div className="py-8 sm:pt-[12vh]">
        <h2 className="text-lg font-medium text-muted">Put this together in {course.name}</h2>
        <p className="mt-2 text-4xl font-bold sm:text-5xl">{entry.en}</p>
        <div
          role="group"
          aria-label="Your answer"
          className="mt-8 flex min-h-[4.5rem] flex-wrap items-center gap-2 border-y-2 border-line py-2"
        >
          {placed.map((i) => (
            <button
              key={i}
              type="button"
              disabled={checked}
              aria-label={`Remove ${tiles[i]}`}
              onClick={() => setPlaced(placed.filter((p) => p !== i))}
              className={tile}
            >
              <Term course={course}>{tiles[i]}</Term>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Words to choose from" className="mt-5 flex flex-wrap gap-2">
          {tiles.map((word, i) => (
            <button
              key={i}
              type="button"
              disabled={checked || placed.includes(i)}
              onClick={() => setPlaced([...placed, i])}
              className={`${tile} disabled:opacity-35`}
            >
              <Term course={course}>{word}</Term>
            </button>
          ))}
        </div>
      </div>
      <Footer
        verdict={
          checked
            ? {
                correct,
                children: !correct && (
                  <p>
                    Answer: <Term course={course} className="font-semibold">{entry.term}</Term>
                  </p>
                ),
              }
            : undefined
        }
        onContinue={() => onDone(correct ? [] : [entry.id], !correct)}
      >
        <button type="button" onClick={() => setCorrect(false)} className={`${secondary} flex-auto sm:flex-none`}>
          I don't know
        </button>
        <Button data-main onClick={check} disabled={placed.length === 0} className="flex-auto sm:w-40 sm:flex-none">Check</Button>
      </Footer>
    </>
  )
}
