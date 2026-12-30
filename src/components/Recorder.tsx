import { Mic, Square, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { deleteRecording, saveRecording, useRecordings } from '../lib/recordings'
import { secondary } from './Button'
import { SpeakButton } from './SpeakButton'

const LONGEST_MS = 8000

/** Record, hear and delete the sound of one word. Give it `key={word}` so it stops when the word changes. */
export function Recorder({ word, term }: { word: string; term: string }) {
  const recorded = useRecordings().has(word)
  const [recording, setRecording] = useState(false)
  const [problem, setProblem] = useState('')
  const recorder = useRef<MediaRecorder>(undefined)
  const left = useRef(false)

  useEffect(() => {
    left.current = false
    return () => {
      left.current = true
      if (recorder.current?.state === 'recording') recorder.current.stop()
    }
  }, [])

  async function start() {
    setProblem('')
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setProblem('Lugha cannot use the microphone. Allow it in your browser settings, then try again.')
      return
    }
    const release = () => stream.getTracks().forEach((track) => track.stop())
    if (left.current) return release()
    const chunks: Blob[] = []
    const media = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 })
    recorder.current = media
    const limit = setTimeout(() => media.state === 'recording' && media.stop(), LONGEST_MS)
    media.ondataavailable = (event) => chunks.push(event.data)
    media.onstop = () => {
      clearTimeout(limit)
      release()
      setRecording(false)
      // Moving to another word cuts the recording short, so it is not worth keeping.
      if (left.current) return
      saveRecording(word, new Blob(chunks, { type: media.mimeType })).catch(() =>
        setProblem('The recording could not be saved. Your browser may be out of space.'),
      )
    }
    media.start()
    setRecording(true)
  }

  if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices) {
    return <p className="text-muted">This browser cannot record sound.</p>
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {recording ? (
          <button type="button" onClick={() => recorder.current?.stop()} className={`${secondary} border-bad text-bad`}>
            <Square aria-hidden className="size-5 fill-current" /> Stop
          </button>
        ) : (
          <button type="button" onClick={start} className={secondary}>
            <Mic aria-hidden className="size-5" /> {recorded ? 'Record again' : 'Record it'}
          </button>
        )}
        {!recording && <SpeakButton word={word} label={`Play ${term}`} />}
        {!recording && recorded && (
          <button
            type="button"
            aria-label={`Delete the recording of ${term}`}
            onClick={() => deleteRecording(word).catch(() => setProblem('The recording could not be deleted.'))}
            className="press hover-tint grid size-11 place-items-center rounded-full text-muted"
          >
            <Trash2 aria-hidden className="size-5" />
          </button>
        )}
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-muted">
        {recording ? 'Recording. Say the word, then press Stop.' : ''}
      </p>
      {problem && <p role="alert" className="text-sm font-medium text-bad">{problem}</p>}
    </div>
  )
}
