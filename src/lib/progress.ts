import type { CourseId, Entry } from '../data/types'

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
export const DAILY_GOAL = 20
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Saved data can be missing, damaged or from another version. None of those may stop the app opening. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data) || data.version !== 1 || !isRecord(data.courses) || !isRecord(data.xpByDay)) return EMPTY
    const valid = Object.values(data.courses).every(
      (course) => isRecord(course) && Array.isArray(course.done) && isRecord(course.words),
    )
    return valid ? (data as unknown as Progress) : EMPTY
  } catch {
    return EMPTY
  }
}
