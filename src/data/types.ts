export type SourceId = 'wiktionary' | 'wikivoyage' | 'wikipedia' | 'asjp' | 'taylor1891' | 'tyg'

export interface Entry {
  /** Unique within a course. Saved progress refers to it, so never rename one. */
  id: string
  term: string
  en: string
  /** Other spellings or synonyms accepted when the learner types an answer. */
  alt?: string[]
  note?: string
  sources: SourceId[]
}

export interface Unit {
  id: string
  title: string
  entries: Entry[]
}

export type CourseId = 'giriama' | 'kikuyu' | 'luo'

export interface Course {
  id: CourseId
  name: string
  /** What speakers call the language. */
  autonym: string
  /** BCP 47 tag, so screen readers and browsers do not treat terms as English. */
  lang: string
  region: string
  /** Letters that are hard to reach on an English keyboard. */
  extraKeys: string[]
  /** False until a fluent speaker has checked every entry. */
  reviewed: boolean
  units: Unit[]
}
