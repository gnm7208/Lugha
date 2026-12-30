import { expect, it } from 'vitest'
import type { Entry } from '../data/types'
import type { Exercise } from './exercises'
import { advance, startSession } from './session'

const make = (id: string): Exercise => ({ type: 'type', entry: { id, term: id, en: id, sources: [] } as Entry })

it('brings a missed exercise back at the end and remembers the miss', () => {
  let session = startSession([make('a'), make('b')])
  session = advance(session, ['a'], true)
  expect(session.queue.map((e) => e.type === 'type' && e.entry.id)).toEqual(['b', 'a'])
  expect(session.completed).toBe(0)
  session = advance(advance(session, [], false), [], false)
  expect(session).toMatchObject({ queue: [], completed: 2, total: 2, missed: ['a'] })
})
