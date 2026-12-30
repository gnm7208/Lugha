import { useEffect, useRef, type ReactNode } from 'react'
import { playSound } from '../lib/sound'
import { Button } from './Button'

interface Props {
  /** Set once the answer has been checked. */
  verdict?: { correct: boolean; children?: ReactNode }
  onContinue: () => void
  /** The button to show before the answer is checked, if any. */
  children?: ReactNode
}

/** Stays at the bottom of the lesson, so the main button never moves between questions. */
export function Footer({ verdict, onContinue, children }: Props) {
  const button = useRef<HTMLDivElement>(null)
  const checked = verdict !== undefined
  const correct = verdict?.correct

  // Enter then moves on, without reaching for the mouse.
  useEffect(() => {
    if (checked) button.current?.querySelector('button')?.focus()
  }, [checked])

  useEffect(() => {
    if (correct !== undefined) playSound(correct ? 'right' : 'wrong')
  }, [correct])

  // Enter works even when nothing has the focus, as on a card that asks nothing.
  useEffect(() => {
    function press(event: KeyboardEvent) {
      if (event.key !== 'Enter' || event.repeat) return
      if ((event.target as Element).closest?.('button, a, input')) return
      button.current?.querySelector<HTMLButtonElement>('button[data-main]')?.click()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [])

  return (
    <div
      className={`sticky bottom-0 -mx-5 mt-auto flex min-h-28 flex-wrap items-center justify-between gap-4 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] ${
        verdict ? (verdict.correct ? 'full-bleed bg-good-bg [--bleed:var(--good-bg)]' : 'full-bleed bg-bad-bg [--bleed:var(--bad-bg)]') : 'bg-page'
      }`}
    >
      <div role="status" className="min-w-0 flex-1 basis-56">
        {verdict && (
          <div className={`enter ${verdict.correct ? 'text-good' : 'text-bad'}`}>
            <p className="text-xl font-bold">{verdict.correct ? 'Correct' : 'Not quite'}</p>
            <div className="text-ink">{verdict.children}</div>
          </div>
        )}
      </div>
      <div ref={button} className="flex w-full flex-wrap gap-3 sm:w-auto">
        {verdict ? <Button onClick={onContinue} className="w-full sm:w-40">Continue</Button> : children}
      </div>
    </div>
  )
}
