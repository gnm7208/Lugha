import type { Course, Entry } from '../data/types'
import { wordKey } from '../lib/checks'
import { Button } from './Button'
import type { OnDone } from './ExerciseView'
import { Footer } from './Footer'
import { SpeakButton } from './SpeakButton'
import { Term } from './Term'

export function LearnCard({ course, entry, onDone }: { course: Course; entry: Entry; onDone: OnDone }) {
  const next = () => onDone([], false)
  return (
    <>
      <div className="enter my-auto py-10">
        <h2 className="text-lg font-medium text-muted">{entry.term.includes(' ') ? 'New phrase' : 'New word'}</h2>
        <p className="mt-3 text-5xl leading-tight font-bold break-words text-accent-text sm:text-6xl">
          <Term course={course}>{entry.term}</Term>
        </p>
        <p className="mt-4 text-2xl">{entry.en}</p>
        <div className="mt-5 empty:hidden">
          <SpeakButton word={wordKey(course, entry.id)} label={`Play ${entry.term}`} autoPlay />
        </div>
        {entry.note && <p className="mt-4 max-w-prose text-muted">{entry.note}</p>}
      </div>
      <Footer onContinue={next}>
        <Button data-main onClick={next} className="w-full sm:w-40">Got it</Button>
      </Footer>
    </>
  )
}
