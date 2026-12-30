import { courseEntries } from '../data'
import type { Course, CourseId, Entry } from '../data/types'
import { isRecord, omit, parseJson, pick } from './json'
import type { Session } from './session'
import { createStore } from './store'
import { words } from './text'

/** A lesson that was left partway. Losing it to a phone call or the Back button would be cruel. */
export interface Unfinished {
  entries: Entry[]
  session: Session
}

const store = createStore('lugha.unfinished', (raw) => pick<Unfinished>(parseJson(raw), isRecord))

export const useUnfinished = store.use
export const unfinishedKey = (courseId: CourseId, name: string) => `${courseId}/${name}`

export const keepUnfinished = (key: string, lesson: Unfinished) => store.update((all) => ({ ...all, [key]: lesson }))

export function dropUnfinished(key: string) {
  if (key in store.get()) store.update((all) => omit(all, key))
}

export const dropCourseUnfinished = (id: CourseId) =>
  store.update((all) => Object.fromEntries(Object.entries(all).filter(([key]) => !key.startsWith(`${id}/`))))

export const dropAllUnfinished = () => store.update(() => ({}))

/** Bring a saved lesson back with today's words. Gives up if a word has since been removed or respelled. */
export function restoreUnfinished(course: Course, key: string): Unfinished | undefined {
  const saved = store.get()[key]
  if (!saved) return undefined
  const byId = new Map(courseEntries(course).map((entry) => [entry.id, entry]))
  try {
    const { entries, session } = JSON.parse(JSON.stringify(saved), (_, value: unknown) => {
      if (!isRecord(value) || typeof value.term !== 'string') return value
      const entry = byId.get(value.id as string)
      if (!entry) throw new Error('word removed')
      return entry
    }) as Unfinished
    const sound =
      entries.length > 0 &&
      session.queue.length > 0 &&
      session.completed < session.total &&
      Array.isArray(session.missed) &&
      session.queue.every(
        (e) => e.type !== 'build' || words(e.entry.term).every((word) => e.tiles.includes(word.toLowerCase())),
      )
    return sound ? { entries, session } : undefined
  } catch {
    return undefined
  }
}
