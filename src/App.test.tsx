import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import App from './App'
import { Player } from './components/Player'
import { kikuyu } from './data/kikuyu'
import { luo } from './data/luo'
import { progressStore } from './hooks/useProgress'
import { createBackup } from './lib/backup'
import { checksStore } from './lib/checks'
import { dayKey, EMPTY, parseProgress } from './lib/progress'
import { DEFAULTS, settingsStore } from './lib/settings'
import { dropAllUnfinished } from './lib/unfinished'
import { courseLessons } from './lib/lessons'
import { words } from './lib/text'

beforeEach(() => {
  progressStore.update(() => EMPTY)
  settingsStore.update(() => DEFAULTS)
  checksStore.update(() => ({}))
  dropAllUnfinished()
})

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
        name="test"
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

it('picks up a lesson where it was left, and can start it over', async () => {
  const user = userEvent.setup()
  const [first, second] = courseLessons(luo).find((l) => l.id === 'numbers-1')!.entries
  const { unmount } = open('/luo/lesson/numbers-1')
  expect(document.title).toBe('Numbers, lesson 1, Luo | Lugha')
  await user.click(screen.getByRole('button', { name: 'Got it' }))
  unmount()
  open('/luo/lesson/numbers-1')
  expect(screen.getByText(second.term)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Start over' }))
  expect(screen.getByText(first.term)).toBeInTheDocument()
  expect(screen.queryByText(/where you left off/)).not.toBeInTheDocument()
})

it('lets a stuck learner see the answer, and asks again', async () => {
  const user = userEvent.setup()
  const [entry] = kikuyu.units[1].entries
  render(
    <MemoryRouter>
      <Player course={kikuyu} title="Test" name="stuck" entries={[entry]} createExercises={() => [{ type: 'type', entry }]} />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('button', { name: "I don't know" }))
  expect(screen.getByText(/Answer:/)).toHaveTextContent(entry.term)
  await user.keyboard('{Enter}')
  await user.keyboard(`${entry.term}{Enter}{Enter}`)
  expect(screen.getByText('Practise again today')).toBeInTheDocument()
})

it('can be played with the keyboard alone', async () => {
  const user = userEvent.setup()
  const [entry, ...others] = luo.units[1].entries
  const options = [others[0], entry, others[1], others[2]]
  render(
    <MemoryRouter>
      <Player
        course={luo}
        title="Test"
        name="keys"
        entries={[entry]}
        createExercises={() => [{ type: 'learn', entry }, { type: 'meaning', entry, options }]}
      />
    </MemoryRouter>,
  )
  await user.keyboard('{Enter}2')
  expect(screen.getByText('Correct')).toBeInTheDocument()
  await user.keyboard('{Enter}')
  expect(screen.getByText('No mistakes')).toBeInTheDocument()
})

it('practises learned words when nothing is due', async () => {
  const [entry] = luo.units[0].entries
  progressStore.update(() => ({ ...EMPTY, courses: { luo: { done: [], words: { [entry.id]: { box: 4, due: '2999-01-01' } } } } }))
  const user = userEvent.setup()
  open('/luo')
  await user.click(screen.getByRole('link', { name: 'Practise' }))
  expect(screen.getByText(entry.en)).toBeInTheDocument()
})

it('uses the settings, saves them, and restores a backup without losing newer progress', async () => {
  const user = userEvent.setup()
  progressStore.update(() => ({ ...EMPTY, xpByDay: { '2026-12-01': 15 } }))
  open('/settings')
  await user.click(screen.getByRole('radio', { name: '40, four lessons' }))
  await user.click(screen.getByRole('radio', { name: 'Dark' }))
  await user.click(screen.getByRole('switch', { name: /Typing questions/ }))
  expect(settingsStore.get()).toEqual({ theme: 'dark', look: 'classic', dailyGoal: 40, sounds: true, typing: false })
  expect(document.documentElement.dataset.theme).toBe('dark')

  const picker = screen.getByLabelText('Lugha file')
  await user.upload(picker, new File(['{"hello":1}'], 'other.json', { type: 'application/json' }))
  expect(await screen.findByText(/not a Lugha file/)).toBeInTheDocument()
  const progress = { ...EMPTY, xpByDay: { '2026-11-30': 10 }, courses: { luo: { done: ['greetings-1'], words: {} } } }
  const backup = createBackup({ progress, settings: DEFAULTS, checks: {} }, new Date())
  await user.upload(picker, new File([backup], 'backup.json', { type: 'application/json' }))
  expect(await screen.findByText(/Backup added/)).toBeInTheDocument()
  expect(progressStore.get().xpByDay).toEqual({ '2026-11-30': 10, '2026-12-01': 15 })

  await user.click(screen.getByRole('button', { name: 'Reset Luo' }))
  await user.click(screen.getByRole('button', { name: 'Reset' }))
  expect(progressStore.get().courses.luo).toBeUndefined()
  await user.click(screen.getByRole('button', { name: 'Delete everything' }))
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText(/Everything was deleted/)).toBeInTheDocument()
  expect(progressStore.get()).toEqual(EMPTY)
})

it('collects corrections from a speaker into a report', async () => {
  const user = userEvent.setup()
  const entries = luo.units[0].entries
  open('/luo/check')
  await user.click(screen.getByRole('button', { name: 'It is right' }))
  expect(screen.getByRole('heading', { name: entries[1].term })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'It needs fixing' }))
  await user.type(screen.getByLabelText('What should it be?'), 'Better word')
  const report = screen.getByText(/Lugha word check: Luo/)
  expect(report).toHaveTextContent('2 of 84 words checked, 1 right, 1 to fix.')
  expect(report).toHaveTextContent(`${entries[1].term} (${entries[1].en}) [${entries[1].id}]: Better word`)
})

it('filters the word list by what has been learned', async () => {
  const user = userEvent.setup()
  const [entry] = luo.units[0].entries
  progressStore.update(() => ({ ...EMPTY, courses: { luo: { done: [], words: { [entry.id]: { box: 2, due: '2000-01-01' } } } } }))
  open('/luo/words')
  expect(screen.getByText('84 words')).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'Due now' }))
  expect(screen.getByText('1 word')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Strength 2 of 5' })).toBeInTheDocument()
})

it('shows progress across languages', () => {
  const today = dayKey(new Date())
  progressStore.update(() => ({ ...EMPTY, xpByDay: { [today]: 25 }, courses: { luo: { done: ['greetings-1'], words: {} } } }))
  open('/progress')
  expect(screen.getByText('1 day in a row')).toBeInTheDocument()
  expect(screen.getByText('1 of 20')).toBeInTheDocument()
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

it('puts on the second look, keeps it, and takes it off again', async () => {
  const user = userEvent.setup()
  open('/settings')
  expect(screen.getByRole('radio', { name: 'Classic' })).toBeChecked()
  await user.click(screen.getByRole('radio', { name: 'Poster' }))
  expect(document.documentElement.dataset.look).toBe('poster')
  expect(settingsStore.get().look).toBe('poster')
  await user.click(screen.getByRole('radio', { name: 'Classic' }))
  expect(document.documentElement.dataset.look).toBe('classic')
})
