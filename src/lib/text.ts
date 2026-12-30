import type { Entry } from '../data/types'

export type Grade = 'exact' | 'spelling' | 'wrong'

const APOSTROPHES = /[\u2018\u2019\u02BC\u0060\u00B4]/g

/** Ignore differences that say nothing about knowing the word: case, spacing, end punctuation. */
export function normalize(text: string): string {
  return text
    .normalize('NFC')
    .replace(APOSTROPHES, "'")
    .toLowerCase()
    .replace(/[?!.,\u2026]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Also drop the marks an English keyboard makes hard to type. */
export function withoutMarks(text: string): string {
  return normalize(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f']/g, '')
}

/**
 * `spelling` means right word, missing marks. It counts as correct, but the
 * learner is shown the proper spelling because ĩ/i and ũ/u are different vowels.
 */
export function gradeTyped(answer: string, entry: Entry): Grade {
  const accepted = [entry.term, ...(entry.alt ?? [])]
  if (accepted.some((term) => normalize(term) === normalize(answer))) return 'exact'
  if (accepted.some((term) => withoutMarks(term) === withoutMarks(answer))) return 'spelling'
  return 'wrong'
}

/** Split a phrase into tiles, without the punctuation that would give away the last word. */
export const words = (term: string): string[] =>
  term
    .replace(/[?!.,\u2026]/g, '')
    .split(/\s+/)
    .filter(Boolean)
