import { Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { playRecording, useRecordings } from '../lib/recordings'

interface Props {
  /** The word's key, as made by `wordKey`. */
  word: string
  label: string
  autoPlay?: boolean
  large?: boolean
}

/** Plays the recording of a word. Nothing is shown for a word without one. */
export function SpeakButton({ word, label, autoPlay = false, large = false }: Props) {
  const recorded = useRecordings().has(word)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // Browsers block sound until the first tap. The button still works, so that needs no message.
    if (autoPlay && recorded) playRecording(word).catch(() => undefined)
  }, [autoPlay, recorded, word])

  if (!recorded) return null
  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        aria-label={label}
        onClick={() => playRecording(word).then(() => setFailed(false), () => setFailed(true))}
        className={`press hover-tint grid shrink-0 place-items-center rounded-full border-2 border-accent-text text-accent-text ${
          large ? 'size-24' : 'size-11'
        }`}
      >
        <Volume2 aria-hidden className={large ? 'size-10' : 'size-5'} />
      </button>
      {failed && <span role="alert" className="text-sm font-medium text-bad">This recording will not play here.</span>}
    </span>
  )
}
