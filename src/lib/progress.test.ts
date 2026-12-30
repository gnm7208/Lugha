import { describe, expect, it } from 'vitest'
import type { Entry } from '../data/types'
import { courseProgress, dayKey, dueEntries, EMPTY, parseProgress, recordResult, schedule, streak } from './progress'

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
