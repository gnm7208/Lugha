import type { Exercise } from './exercises'

/** One run through a lesson. A missed exercise goes to the back of the queue until it is right. */
export interface Session {
  queue: Exercise[]
  total: number
  completed: number
  /** Ids of entries missed at least once. */
  missed: string[]
}

export const startSession = (queue: Exercise[]): Session => ({
  queue,
  total: queue.length,
  completed: 0,
  missed: [],
})

export function advance(session: Session, missedIds: string[], retry: boolean): Session {
  const [current, ...rest] = session.queue
  if (!current) return session
  return {
    ...session,
    queue: retry ? [...rest, current] : rest,
    completed: session.completed + (retry ? 0 : 1),
    missed: [...new Set([...session.missed, ...missedIds])],
  }
}
