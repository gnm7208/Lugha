import { expect, it } from 'vitest'
import { luo } from '../data/luo'
import { courseLessons, nextLesson } from './lessons'

it('moves on from the current lesson, then goes back for skipped ones, then stops', () => {
  const ids = courseLessons(luo).map((lesson) => lesson.id)
  expect(nextLesson(luo, [])?.id).toBe(ids[0])
  expect(nextLesson(luo, [ids[4]], ids[4])?.id).toBe(ids[5])
  expect(nextLesson(luo, ids.slice(1), ids.at(-1))?.id).toBe(ids[0])
  expect(nextLesson(luo, ids, ids[0])).toBeUndefined()
})
