import { courseEntries } from '../data'
import type { Course, Entry } from '../data/types'
import { shuffle, type Rng } from './random'
import { words } from './text'

export type Exercise =
  | { type: 'learn'; entry: Entry }
  | { type: 'meaning'; entry: Entry; options: Entry[] }
  | { type: 'term'; entry: Entry; options: Entry[] }
  | { type: 'listen'; entry: Entry; options: Entry[] }
  | { type: 'match'; entries: Entry[]; left: Entry[]; right: Entry[] }
  | { type: 'type'; entry: Entry }
  | { type: 'build'; entry: Entry; tiles: string[] }

const OPTION_COUNT = 4
const EXTRA_TILES = 2

/** The answer plus wrong options, taken from the same unit first so the choice takes thought. */
function options(course: Course, entry: Entry, rng: Rng): Entry[] {
  const unit = course.units.find((u) => u.entries.includes(entry))
  const near = shuffle(unit?.entries ?? [], rng)
  const far = shuffle(courseEntries(course), rng)
  const picked = [entry]
  for (const candidate of [...near, ...far]) {
    if (picked.length === OPTION_COUNT) break
    if (picked.every((p) => p.en !== candidate.en && p.term !== candidate.term)) picked.push(candidate)
  }
  return shuffle(picked, rng)
}

function build(course: Course, entry: Entry, rng: Rng): Exercise {
  const answer = words(entry.term)
  const seen = new Set(answer.map((word) => word.toLowerCase()))
  const extras: string[] = []
  for (const word of shuffle(courseEntries(course).flatMap((e) => words(e.term)), rng)) {
    if (extras.length === EXTRA_TILES) break
    if (seen.has(word.toLowerCase())) continue
    seen.add(word.toLowerCase())
    extras.push(word)
  }
  // Lower case throughout, or the capital would mark the first tile.
  return { type: 'build', entry, tiles: shuffle([...answer, ...extras], rng).map((t) => t.toLowerCase()) }
}

export interface Preferences {
  /** False asks with choices instead of a keyboard. */
  typing?: boolean
  /** Whether a word has a recording to listen to. */
  recorded?: (entry: Entry) => boolean
}

const choose = (type: 'meaning' | 'term' | 'listen', course: Course, entry: Entry, rng: Rng): Exercise => ({
  type,
  entry,
  options: options(course, entry, rng),
})

function produce(course: Course, entry: Entry, rng: Rng, { typing = true }: Preferences): Exercise {
  if (words(entry.term).length > 1) return build(course, entry, rng)
  return typing ? { type: 'type', entry } : choose('term', course, entry, rng)
}

/** Meet a few words, recognise them, match them all, listen, then produce each one from memory. */
export function lessonExercises(
  course: Course,
  entries: Entry[],
  preferences: Preferences = {},
  rng: Rng = Math.random,
): Exercise[] {
  const exercises: Exercise[] = []
  const groupSize = Math.ceil(entries.length / 2)
  for (let i = 0; i < entries.length; i += groupSize) {
    const group = entries.slice(i, i + groupSize)
    exercises.push(...group.map((entry): Exercise => ({ type: 'learn', entry })))
    exercises.push(...shuffle(group, rng).map((entry) => choose('meaning', course, entry, rng)))
  }
  exercises.push({ type: 'match', entries, left: shuffle(entries, rng), right: shuffle(entries, rng) })
  const recorded = entries.filter((entry) => preferences.recorded?.(entry))
  exercises.push(...shuffle(recorded, rng).map((entry) => choose('listen', course, entry, rng)))
  exercises.push(...shuffle(entries, rng).map((entry) => produce(course, entry, rng, preferences)))
  return exercises
}

/** Reviews skip the introductions and mix choosing with producing. */
export function reviewExercises(
  course: Course,
  entries: Entry[],
  preferences: Preferences = {},
  rng: Rng = Math.random,
): Exercise[] {
  return shuffle(entries, rng).map((entry, i) => {
    if (i % 2 === 1) return produce(course, entry, rng, preferences)
    return choose(preferences.recorded?.(entry) ? 'listen' : 'term', course, entry, rng)
  })
}
