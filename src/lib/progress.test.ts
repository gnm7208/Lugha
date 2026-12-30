import { describe, expect, it } from 'vitest'
import type { Entry } from '../data/types'
import { courseProgress, dayKey, dueEntries, EMPTY, longestStreak, mergeProgress, parseProgress, recordResult, schedule, streak, weakestEntries } from './progress'

const now = new Date(2026, 11, 30, 1, 0)
const entries: Entry[] = ['a', 'b'].map((id) => ({ id, term: id, en: id, sources: [] }))
const result = { courseId: 'luo', lessonId: 'greetings-1', entries, missed: ['b'] } as const

describe('schedule', () => {
  it('waits longer after each right answer and starts again after a miss', () => {
    const first = schedule(undefined, true, now)
    expect(first).toEqual({ box: 1, due: '2026-12-31' })
    expect(schedule(first, true, now)).toEqual({ box: 2, due: '2027-01-02' })
    expect(schedule({ box: 5, due: '2026-12-30' }, true, now).box).toBe(5)
    expect(schedule({ box: 5, due: '2026-12-30' }, false, now)).toEqual({ box: 0, due: '2026-12-30' })
  })
})

describe('recordResult', () => {
  const after = recordResult(EMPTY, { ...result, entries, missed: ['b'] }, now)

  it('saves the lesson, XP and word schedule under the local day', () => {
    expect(dayKey(now)).toBe('2026-12-30')
    expect(after.xpByDay).toEqual({ '2026-12-30': 10 })
    expect(courseProgress(after, 'luo').done).toEqual(['greetings-1'])
    expect(dueEntries(courseProgress(after, 'luo'), entries, now).map((e) => e.id)).toEqual(['b'])
  })

  it('does not push words further away when a lesson is replayed the same day', () => {
    const again = recordResult(after, { ...result, entries, missed: [] }, now)
    expect(courseProgress(again, 'luo').words.a).toEqual({ box: 1, due: '2026-12-31' })
    expect(courseProgress(again, 'luo').done).toHaveLength(1)
    expect(again.xpByDay['2026-12-30']).toBe(25)
  })
})

describe('streak', () => {
  it('counts consecutive days across a year boundary and survives an unfinished today', () => {
    const days = { '2026-12-30': 10, '2026-12-31': 10, '2027-01-01': 10 }
    expect(streak(days, new Date(2027, 0, 1))).toBe(3)
    expect(streak(days, new Date(2027, 0, 2))).toBe(3)
    expect(streak(days, new Date(2027, 0, 3))).toBe(0)
  })
})

it.each([null, '', 'nope', '[]', '{"version":2}', '{"version":1,"courses":{"luo":{}},"xpByDay":{}}'])(
  'opens with empty progress when saved data is %s',
  (raw) => expect(parseProgress(raw)).toEqual(EMPTY),
)

it('keeps the sound parts of damaged data', () => {
  const raw = JSON.stringify({
    version: 1,
    courses: { luo: { done: ['greetings-1', 7], words: { a: { box: 1, due: '2026-12-31' }, b: { box: 99, due: 'x' }, c: null } }, elvish: {} },
    xpByDay: { '2026-12-30': 10, yesterday: 5, '2026-12-29': 'lots' },
  })
  expect(parseProgress(raw)).toEqual({
    version: 1,
    courses: { luo: { done: ['greetings-1'], words: { a: { box: 1, due: '2026-12-31' } } } },
    xpByDay: { '2026-12-30': 10 },
  })
})

it('merges a backup by keeping the latest practice of each word, and is safe to repeat', () => {
  const here = {
    version: 1 as const,
    courses: { luo: { done: ['greetings-1'], words: { a: { box: 0, due: '2026-12-30' }, b: { box: 1, due: '2026-12-21' } } } },
    xpByDay: { '2026-12-30': 10 },
  }
  const backup = {
    version: 1 as const,
    // a was last practised on 24 December, before it was forgotten here. b was practised on 25 December, after here.
    courses: { luo: { done: ['numbers-1'], words: { a: { box: 3, due: '2026-12-31' }, b: { box: 2, due: '2026-12-28' } } } },
    xpByDay: { '2026-12-30': 25, '2026-12-24': 15 },
  }
  const merged = mergeProgress(here, backup)
  expect(merged.courses.luo).toEqual({
    done: ['greetings-1', 'numbers-1'],
    words: { a: { box: 0, due: '2026-12-30' }, b: { box: 2, due: '2026-12-28' } },
  })
  expect(merged.xpByDay).toEqual({ '2026-12-30': 25, '2026-12-24': 15 })
  expect(mergeProgress(merged, backup)).toEqual(merged)
})

it('finds the longest streak and the weakest words', () => {
  expect(longestStreak({ '2026-01-31': 10, '2026-02-01': 10, '2026-02-02': 10, '2026-12-30': 10 })).toBe(3)
  expect(longestStreak({})).toBe(0)
  const words = { a: { box: 3, due: '2026-12-31' }, b: { box: 1, due: '2027-01-05' } }
  expect(weakestEntries({ done: [], words }, entries).map((e) => e.id)).toEqual(['b', 'a'])
})
