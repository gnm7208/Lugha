import { cleanChecks, type Checks } from './checks'
import { isRecord, parseJson } from './json'
import { cleanProgress, dayKey, type Progress } from './progress'
import { cleanSettings, type Settings } from './settings'

export interface Backup {
  progress: Progress
  settings: Settings
  checks: Checks
}

export const createBackup = (data: Backup, now: Date): string =>
  JSON.stringify({ app: 'lugha', kind: 'backup', savedAt: now.toISOString(), ...data })

/** Undefined when the file is not a Lugha backup. */
export function readBackup(text: string): Backup | undefined {
  const data = parseJson(text)
  if (!isRecord(data) || data.app !== 'lugha' || data.kind !== 'backup') return undefined
  if (!isRecord(data.progress) || data.progress.version !== 1) return undefined
  return {
    progress: cleanProgress(data.progress),
    settings: cleanSettings(data.settings),
    checks: cleanChecks(data.checks),
  }
}

export function downloadFile(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Some browsers read the file only after this function returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export const fileName = (what: string, now: Date) => `lugha-${what}-${dayKey(now)}.json`
