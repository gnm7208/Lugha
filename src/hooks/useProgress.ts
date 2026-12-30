import type { CourseId } from '../data/types'
import { mergeProgress, parseProgress, recordResult, withoutCourse, type Progress, type Result } from '../lib/progress'
import { createStore } from '../lib/store'

export const progressStore = createStore('lugha.progress', parseProgress)
export const useProgress = progressStore.use

/** Returns false when the browser refused to store it, so the page can say so. */
export function saveResult(result: Result, now = new Date()): boolean {
  // Ask the browser not to clear this app's data when the phone runs low on space.
  void navigator.storage?.persist?.().catch(() => undefined)
  return progressStore.update((progress) => recordResult(progress, result, now))
}

export const addProgress = (backup: Progress): boolean => progressStore.update((now) => mergeProgress(now, backup))
export const resetCourse = (id: CourseId): boolean => progressStore.update((now) => withoutCourse(now, id))
