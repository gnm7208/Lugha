import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import App from './App'
import { Player } from './components/Player'
import { kikuyu } from './data/kikuyu'
import { parseProgress } from './lib/progress'
import { courseLessons } from './lib/lessons'
import { words } from './lib/text'

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

it('plays a whole lesson, asks a missed word again, and saves the result', async () => {
  const user = userEvent.setup()
  const lesson = courseLessons(kikuyu)[0]
  open(`/kikuyu/lesson/${lesson.id}`)
  const seen = new Set<string>()
  let missedOnce = false

  for (let step = 0; step < 40 && !screen.queryByText(/You earned/); step++) {
    const got = screen.queryByRole('button', { name: 'Got it' })
    if (got) {
      seen.add('learn')
      await user.click(got)
      continue
    }
    if (screen.queryByText('What does this mean?')) {
      seen.add('meaning')
      const entry = lesson.entries.find((e) => screen.queryByText(e.term))!
      const options = within(screen.getByRole('list')).getAllByRole('button')
      const isAnswer = (b: HTMLElement) => b.textContent === entry.en
      await user.click(options.find((b) => (missedOnce ? isAnswer(b) : !isAnswer(b)))!)
      expect(screen.getByText(missedOnce ? 'Correct' : 'Not quite')).toBeInTheDocument()
      missedOnce = true
    } else if (screen.queryByText('Match the pairs')) {
      seen.add('match')
      for (const entry of lesson.entries) {
        await user.click(screen.getByRole('button', { name: entry.term }))
        await user.click(screen.getByRole('button', { name: entry.en }))
      }
    } else {
      seen.add('build')
      const entry = lesson.entries.find((e) => screen.queryByText(e.en))!
      const tiles = within(screen.getByRole('group', { name: 'Words to choose from' }))
      for (const word of words(entry.term)) await user.click(tiles.getByRole('button', { name: word.toLowerCase() }))
      await user.click(screen.getByRole('button', { name: 'Check' }))
      expect(screen.getByText('Correct')).toBeInTheDocument()
    }
    await user.click(screen.getByRole('button', { name: 'Continue' }))
  }

  expect(screen.getByText('You earned 10 points.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Next: Greetings 2' })).toBeInTheDocument()
  expect(screen.getAllByText('Practise again today')).toHaveLength(1)
  expect([...seen].sort()).toEqual(['build', 'learn', 'match', 'meaning'])
  const saved = parseProgress(localStorage.getItem('lugha.progress')).courses.kikuyu!
  expect(saved.done).toEqual([lesson.id])
  expect(Object.keys(saved.words)).toHaveLength(lesson.entries.length)
})

it('puts the cursor in the answer box and accepts a word typed without its marks', async () => {
  const user = userEvent.setup()
  const [entry] = kikuyu.units[1].entries
  render(
    <MemoryRouter>
      <Player
        course={kikuyu}
        title="Test"
        entries={[entry]}
        createExercises={() => [{ type: 'learn', entry }, { type: 'type', entry }]}
      />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('button', { name: 'Got it' }))
  await user.keyboard('imwe{Enter}')
  expect(screen.getByText('Correct')).toBeInTheDocument()
  expect(screen.getByText(/Its full spelling is/)).toHaveTextContent('Ĩmwe')
  await user.keyboard('{Enter}')
  expect(screen.getByText('No mistakes')).toBeInTheDocument()
})

it('warns before a started lesson is thrown away, but not before the first answer', async () => {
  const user = userEvent.setup()
  open('/luo/lesson/numbers-1')
  expect(document.title).toBe('Numbers, lesson 1, Luo | Lugha')
  expect(screen.getByRole('link', { name: 'Back to lessons' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Got it' }))
  await user.click(screen.getByRole('button', { name: 'Leave this lesson' }))
  await user.click(screen.getByRole('button', { name: 'Keep going' }))
  expect(screen.getByRole('button', { name: 'Got it' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Leave this lesson' }))
  await user.click(screen.getByRole('button', { name: 'Leave' }))
  expect(screen.getByRole('link', { name: /Start: Greetings 1/ })).toBeInTheDocument()
})

it('finds words without typing the special letters', async () => {
  const user = userEvent.setup()
  open('/kikuyu/words')
  await user.type(screen.getByRole('searchbox'), 'mugunda')
  expect(screen.getByText('Mũgũnda')).toBeInTheDocument()
  expect(screen.queryByText('Mũtwe')).not.toBeInTheDocument()
})

it('goes home from an unknown language', () => {
  open('/klingon')
  expect(screen.getByRole('heading', { name: 'Which language will you learn?' })).toBeInTheDocument()
})
