import { describe, expect, it } from 'vitest'
import { COURSES, courseEntries } from '.'

describe.each(COURSES.map((course) => [course.name, course] as const))('%s words', (_, course) => {
  const entries = courseEntries(course)

  it('has unique ids, terms and at least one source each', () => {
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length)
    expect(new Set(entries.map((e) => e.term.toLowerCase())).size).toBe(entries.length)
    expect(entries.filter((e) => e.sources.length === 0)).toEqual([])
  })

  it('has no two entries with the same English, which would make a question ambiguous', () => {
    expect(new Set(entries.map((e) => e.en.toLowerCase())).size).toBe(entries.length)
  })
})
