import type { Course, Entry, Unit } from '../data/types'

export interface Lesson {
  id: string
  unit: Unit
  number: number
  entries: Entry[]
}

const MAX_WORDS = 5

/** Split a unit into lessons of nearly equal size, so none ends up with one leftover word. */
export function unitLessons(unit: Unit): Lesson[] {
  const count = Math.ceil(unit.entries.length / MAX_WORDS)
  const base = Math.floor(unit.entries.length / count)
  const extra = unit.entries.length % count
  let start = 0
  return Array.from({ length: count }, (_, i) => {
    const size = base + (i < extra ? 1 : 0)
    const entries = unit.entries.slice(start, start + size)
    start += size
    return { id: `${unit.id}-${i + 1}`, unit, number: i + 1, entries }
  })
}

export const courseLessons = (course: Course): Lesson[] => course.units.flatMap(unitLessons)

/** The first unfinished lesson after `afterId`, then any skipped earlier. */
export function nextLesson(course: Course, done: string[], afterId?: string): Lesson | undefined {
  const lessons = courseLessons(course)
  const start = lessons.findIndex((lesson) => lesson.id === afterId) + 1
  return [...lessons.slice(start), ...lessons.slice(0, start)].find((lesson) => !done.includes(lesson.id))
}
