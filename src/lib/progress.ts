import type { CourseId, Entry } from '../data/types'
import { isRecord, parseJson, pick } from './json'

export interface WordState {
  /** How many reviews in a row were right, capped at the last interval. */
  box: number
  /** Local date (YYYY-MM-DD) when the word should come back. */
  due: string
}

export interface CourseProgress {
  done: string[]
  words: Record<string, WordState>
}

export interface Progress {
  version: 1
  courses: Partial<Record<CourseId, CourseProgress>>
  xpByDay: Record<string, number>
}

export const EMPTY: Progress = { version: 1, courses: {}, xpByDay: {} }
export const LESSON_XP = 10
export const PERFECT_BONUS = 5
export const REVIEW_SIZE = 10

/** Days until a word returns, by box. */
const INTERVALS = [0, 1, 3, 7, 14, 30]

/** Local, not UTC: a lesson at 1 a.m. in Nairobi belongs to that day, not the day before. */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function schedule(previous: WordState | undefined, correct: boolean, now: Date): WordState {
  const box = correct ? Math.min((previous?.box ?? 0) + 1, INTERVALS.length - 1) : 0
  return { box, due: dayKey(addDays(now, INTERVALS[box])) }
}

export const courseProgress = (progress: Progress, id: CourseId): CourseProgress =>
  progress.courses[id] ?? { done: [], words: {} }

export interface Result {
  courseId: CourseId
  /** Absent for a review. */
  lessonId?: string
  entries: Entry[]
  missed: string[]
}

export const earnedXp = (missed: string[]): number => LESSON_XP + (missed.length === 0 ? PERFECT_BONUS : 0)

export function recordResult(progress: Progress, result: Result, now: Date): Progress {
  const course = courseProgress(progress, result.courseId)
  const today = dayKey(now)
  const words = { ...course.words }
  for (const { id } of result.entries) {
    const correct = !result.missed.includes(id)
    // Replaying a lesson the same day must not push a word weeks away.
    if (correct && words[id] && words[id].due > today) continue
    words[id] = schedule(words[id], correct, now)
  }
  const done =
    result.lessonId && !course.done.includes(result.lessonId) ? [...course.done, result.lessonId] : course.done
  return {
    ...progress,
    courses: { ...progress.courses, [result.courseId]: { done, words } },
    xpByDay: { ...progress.xpByDay, [today]: (progress.xpByDay[today] ?? 0) + earnedXp(result.missed) },
  }
}

/** Learned words that are due, longest overdue first. */
export function dueEntries(progress: CourseProgress, entries: Entry[], now: Date): Entry[] {
  const today = dayKey(now)
  return entries
    .filter(({ id }) => progress.words[id] && progress.words[id].due <= today)
    .sort((a, b) => progress.words[a.id].due.localeCompare(progress.words[b.id].due))
}

/** Days in a row with practice. Today not being done yet does not break it. */
export function streak(xpByDay: Record<string, number>, now: Date): number {
  let day = xpByDay[dayKey(now)] ? now : addDays(now, -1)
  let count = 0
  while (xpByDay[dayKey(day)]) {
    count++
    day = addDays(day, -1)
  }
  return count
}

export function longestStreak(xpByDay: Record<string, number>): number {
  return Object.keys(xpByDay).reduce((best, key) => {
    const [year, month, day] = key.split('-').map(Number)
    return Math.max(best, streak(xpByDay, new Date(year, month - 1, day)))
  }, 0)
}

/** Learned words, weakest first, for practice when nothing is due. */
export const weakestEntries = (progress: CourseProgress, entries: Entry[]): Entry[] =>
  entries
    .filter(({ id }) => progress.words[id])
    .sort((a, b) => {
      const [x, y] = [progress.words[a.id], progress.words[b.id]]
      return x.box - y.box || x.due.localeCompare(y.due)
    })

export const TOP_BOX = INTERVALS.length - 1

const COURSE_IDS: CourseId[] = ['giriama', 'kikuyu', 'luo']
const DAY = /^\d{4}-\d{2}-\d{2}$/

const isWordState = (value: unknown): boolean =>
  isRecord(value) &&
  Number.isInteger(value.box) &&
  (value.box as number) >= 0 &&
  (value.box as number) <= TOP_BOX &&
  typeof value.due === 'string' &&
  DAY.test(value.due)

/** Saved data can be missing, damaged or from another version. Keep what is sound, so one bad part loses nothing else. */
export function cleanProgress(data: unknown): Progress {
  if (!isRecord(data) || data.version !== 1) return EMPTY
  const courses: Progress['courses'] = {}
  for (const id of COURSE_IDS) {
    const course = isRecord(data.courses) ? data.courses[id] : undefined
    if (!isRecord(course)) continue
    const done = Array.isArray(course.done) ? course.done.filter((l): l is string => typeof l === 'string') : []
    const words = pick<WordState>(course.words, isWordState)
    if (done.length > 0 || Object.keys(words).length > 0) courses[id] = { done: [...new Set(done)], words }
  }
  const xpByDay = pick<number>(data.xpByDay, (xp, day) => DAY.test(day) && Number.isFinite(xp) && (xp as number) > 0)
  return { version: 1, courses, xpByDay }
}

export const parseProgress = (raw: string | null): Progress => cleanProgress(parseJson(raw))

/** The day a word was last practised, worked out from when it is due. */
const practised = ({ box, due }: WordState): string => {
  const [year, month, day] = due.split('-').map(Number)
  return dayKey(addDays(new Date(year, month - 1, day), -INTERVALS[box]))
}

/** Join two histories, such as a backup and this device. Doing it twice changes nothing. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const courses: Progress['courses'] = {}
  for (const id of COURSE_IDS) {
    if (!a.courses[id] && !b.courses[id]) continue
    const [x, y] = [courseProgress(a, id), courseProgress(b, id)]
    const words = { ...x.words }
    for (const [word, theirs] of Object.entries(y.words)) {
      const mine = words[word]
      if (!mine || practised(theirs) > practised(mine)) words[word] = theirs
    }
    courses[id] = { done: [...new Set([...x.done, ...y.done])], words }
  }
  const xpByDay = { ...a.xpByDay }
  for (const [day, xp] of Object.entries(b.xpByDay)) xpByDay[day] = Math.max(xpByDay[day] ?? 0, xp)
  return { version: 1, courses, xpByDay }
}

export function withoutCourse(progress: Progress, id: CourseId): Progress {
  const { [id]: _, ...courses } = progress.courses
  return { ...progress, courses }
}
