import { describe, expect, it } from 'vitest'
import { COURSES } from '../data'
import { lessonExercises, reviewExercises } from './exercises'
import { courseLessons } from './lessons'
import { gradeTyped, normalize, words } from './text'

describe.each(COURSES.map((course) => [course.name, course] as const))('%s lessons', (_, course) => {
  const lessons = courseLessons(course)

  it('cover every word once, three to five at a time, with unique ids', () => {
    expect(lessons.flatMap((l) => l.entries)).toEqual(course.units.flatMap((u) => u.entries))
    expect(lessons.every((l) => l.entries.length >= 3 && l.entries.length <= 5)).toBe(true)
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
  })

  it('only ask questions that have one right answer', () => {
    for (const lesson of lessons) {
      const all = [...lessonExercises(course, lesson.entries), ...reviewExercises(course, lesson.entries)]
      for (const exercise of all) {
        if (exercise.type === 'meaning' || exercise.type === 'term') {
          expect(exercise.options).toHaveLength(4)
          expect(exercise.options.filter((o) => o.en === exercise.entry.en)).toHaveLength(1)
        }
        if (exercise.type === 'build') {
          const answer = words(exercise.entry.term).map((w) => w.toLowerCase())
          expect(exercise.tiles).toEqual(expect.arrayContaining(answer))
          expect(exercise.tiles.length).toBe(answer.length + 2)
          expect(gradeTyped(answer.join(' '), exercise.entry)).toBe('exact')
          expect(normalize(exercise.tiles[0])).toBe(exercise.tiles[0])
        }
      }
    }
  })

  it('follow the settings: no typing when it is off, and listening only for recorded words', () => {
    const [entry] = lessons[0].entries
    const preferences = { typing: false, recorded: (e: typeof entry) => e === entry }
    for (const lesson of lessons) {
      const all = [
        ...lessonExercises(course, lesson.entries, preferences),
        ...reviewExercises(course, lesson.entries, preferences),
      ]
      expect(all.some((e) => e.type === 'type')).toBe(false)
      expect(all.every((e) => e.type !== 'listen' || e.entry === entry)).toBe(true)
    }
    expect(lessonExercises(course, lessons[0].entries, preferences).filter((e) => e.type === 'listen')).toHaveLength(1)
  })

  it('introduce each word before testing it', () => {
    const met = new Set<string>()
    for (const exercise of lessonExercises(course, lessons[0].entries)) {
      if (exercise.type === 'learn') met.add(exercise.entry.id)
      else if (exercise.type !== 'match') expect(met).toContain(exercise.entry.id)
    }
  })
})
