import { X } from 'lucide-react'
import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, secondary } from './Button'

const look = 'press hover-tint -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-muted'

/** Leaves at once when nothing would be lost, and asks first when it would. */
export function LeaveButton({ to, hasUnsavedAnswers }: { to: string; hasUnsavedAnswers: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  if (!hasUnsavedAnswers) {
    return (
      <Link to={to} aria-label="Back to lessons" className={look}>
        <X aria-hidden />
      </Link>
    )
  }
  return (
    <>
      <button type="button" aria-label="Leave this lesson" className={look} onClick={() => dialog.current?.showModal()}>
        <X aria-hidden />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="leave-title"
        className="m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-3xl bg-surface p-6 text-ink backdrop:bg-black/50"
      >
        <h2 id="leave-title" className="text-2xl font-bold">Leave this lesson?</h2>
        <p className="mt-2 text-muted">Your answers so far will not be saved.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => dialog.current?.close()} className="flex-auto">Keep going</Button>
          <button type="button" onClick={() => navigate(to)} className={`${secondary} flex-auto`}>Leave</button>
        </div>
      </dialog>
    </>
  )
}
