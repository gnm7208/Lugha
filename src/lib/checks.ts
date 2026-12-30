import type { Course } from '../data/types'
import { isRecord, omit, parseJson, pick } from './json'
import { createStore } from './store'

/** What a speaker said about one word. An empty `fix` with `ok: false` means "wrong, but I did not say how". */
export interface Check {
  ok: boolean
  fix: string
}

export type Checks = Record<string, Check>

export const cleanChecks = (data: unknown): Checks =>
  pick<Check>(data, (value) => isRecord(value) && typeof value.ok === 'boolean' && typeof value.fix === 'string')

export const checksStore = createStore('lugha.checks', (raw) => cleanChecks(parseJson(raw)))
export const useChecks = checksStore.use
export const wordKey = (course: Course, entryId: string) => `${course.id}/${entryId}`

export const setCheck = (key: string, check: Check | undefined) =>
  checksStore.update((all) => (check ? { ...all, [key]: check } : omit(all, key)))

/** Plain text that a person can read in a chat and match to `src/data/`. */
export function checksReport(course: Course, checks: Checks): string {
  const entries = course.units.flatMap((unit) => unit.entries)
  const checked = entries.filter(({ id }) => checks[wordKey(course, id)])
  const wrong = checked.filter(({ id }) => !checks[wordKey(course, id)].ok)
  const lines = wrong.map((entry) => {
    const { fix } = checks[wordKey(course, entry.id)]
    return `- ${entry.term} (${entry.en}) [${entry.id}]: ${fix || 'wrong, no correction given'}`
  })
  return [
    `Lugha word check: ${course.name}`,
    `${checked.length} of ${entries.length} words checked, ${checked.length - wrong.length} right, ${wrong.length} to fix.`,
    ...(lines.length > 0 ? ['', ...lines] : []),
  ].join('\n')
}
