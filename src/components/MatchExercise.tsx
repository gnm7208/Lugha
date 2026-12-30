import { useState } from 'react'
import type { Course, Entry } from '../data/types'
import type { Exercise } from '../lib/exercises'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { Term } from './Term'

interface Props {
  course: Course
  exercise: Extract<Exercise, { type: 'match' }>
  onDone: OnDone
}

type Side = 'left' | 'right'

export function MatchExercise({ course, exercise, onDone }: Props) {
  const [selected, setSelected] = useState<{ side: Side; entry: Entry }>()
  const [matched, setMatched] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  const [wrongPair, setWrongPair] = useState<string[]>([])
  const finished = matched.length === exercise.entries.length

  function pick(side: Side, entry: Entry) {
    setWrongPair([])
    if (!selected || selected.side === side) {
      setSelected({ side, entry })
      return
    }
    setSelected(undefined)
    if (selected.entry.id === entry.id) {
      setMatched([...matched, entry.id])
    } else {
      setWrongPair([selected.side + selected.entry.id, side + entry.id])
      setMissed([...new Set([...missed, selected.entry.id, entry.id])])
    }
  }

  const column = (side: Side, entries: Entry[]) => (
    <ul className="grid content-start gap-3">
      {entries.map((entry) => {
        const isMatched = matched.includes(entry.id)
        const isSelected = selected?.side === side && selected.entry.id === entry.id
        const look = isMatched
          ? 'border-good bg-good-bg opacity-60'
          : isSelected
            ? 'border-accent-text bg-surface'
            : wrongPair.includes(side + entry.id)
              ? 'border-bad bg-bad-bg'
              : 'border-line bg-surface'
        return (
          <li key={entry.id}>
            <button
              type="button"
              aria-pressed={isSelected}
              disabled={isMatched}
              onClick={() => pick(side, entry)}
              className={`press hover-edge h-full min-h-16 w-full rounded-2xl border-2 px-3 py-2 font-semibold break-words sm:text-lg ${look}`}
            >
              {side === 'left' ? <Term course={course}>{entry.term}</Term> : entry.en}
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <div className="py-8 sm:pt-[8vh]">
        <h2 className="text-3xl font-bold">Match the pairs</h2>
        <p role="status" className="mt-1 min-h-6 text-muted">
          {wrongPair.length > 0 ? 'Those two do not match. Try again.' : `${matched.length} of ${exercise.entries.length} matched`}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {column('left', exercise.left)}
          {column('right', exercise.right)}
        </div>
      </div>
      <Footer
        verdict={finished ? { correct: true, children: <p>All {matched.length} pairs matched.</p> } : undefined}
        onContinue={() => onDone(missed, false)}
      />
    </>
  )
}
