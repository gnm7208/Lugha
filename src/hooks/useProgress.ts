import { useSyncExternalStore } from 'react'
import { parseProgress, recordResult, type Progress, type Result } from '../lib/progress'

const KEY = 'lugha.progress'
const listeners = new Set<() => void>()

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

let current: Progress = parseProgress(read())

function refresh() {
  current = parseProgress(read())
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', refresh)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', refresh)
  }
}

export const useProgress = (): Progress => useSyncExternalStore(subscribe, () => current)

/** Returns false when the browser refused to store it, so the page can say so. */
export function saveResult(result: Result, now = new Date()): boolean {
  // Another tab may have saved since this one last read.
  const latest = read()
  current = recordResult(latest ? parseProgress(latest) : current, result, now)
  let saved = true
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    saved = false
  }
  listeners.forEach((listener) => listener())
  return saved
}
