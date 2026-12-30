import { TOP_BOX, type WordState } from '../lib/progress'
import { Bead } from './Bead'

/** How well a word is known: one bead for each review passed in a row. */
export const Strength = ({ state }: { state: WordState }) => (
  <span role="img" aria-label={`Strength ${state.box} of ${TOP_BOX}`} className="inline-flex gap-1">
    {Array.from({ length: TOP_BOX }, (_, i) => (
      <Bead key={i} filled={i < state.box} />
    ))}
  </span>
)
