import { expect, it } from 'vitest'
import { giriama } from '../data/giriama'
import { lessonExercises } from './exercises'
import { courseLessons } from './lessons'
import { startSession } from './session'
import { dropUnfinished, keepUnfinished, restoreUnfinished } from './unfinished'

const [{ entries }] = courseLessons(giriama)
const session = startSession(lessonExercises(giriama, entries))

it('restores a lesson with the current word list', () => {
  keepUnfinished('giriama/x', { entries, session })
  const restored = restoreUnfinished(giriama, 'giriama/x')!
  expect(restored).toEqual({ entries, session })
  expect(restored.entries[0]).toBe(entries[0])
  dropUnfinished('giriama/x')
  expect(restoreUnfinished(giriama, 'giriama/x')).toBeUndefined()
})

it('starts fresh when a word was removed, a phrase was respelled, or the data is damaged', () => {
  keepUnfinished('giriama/x', { entries: [{ ...entries[0], id: 'gone' }], session })
  expect(restoreUnfinished(giriama, 'giriama/x')).toBeUndefined()
  const queue = session.queue.map((e) => (e.type === 'build' ? { ...e, tiles: ['old'] } : e))
  expect(queue.some((e) => e.type === 'build')).toBe(true)
  keepUnfinished('giriama/x', { entries, session: { ...session, queue } })
  expect(restoreUnfinished(giriama, 'giriama/x')).toBeUndefined()
  keepUnfinished('giriama/x', {} as never)
  expect(restoreUnfinished(giriama, 'giriama/x')).toBeUndefined()
})
