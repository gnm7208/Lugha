import { Link } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { COURSES, courseEntries } from '../data'
import { SOURCES } from '../data/sources'
import { useTitle } from '../hooks/useTitle'
import { REPOSITORY } from '../lib/links'

const link = 'font-medium underline underline-offset-4'

export function AboutPage() {
  useTitle('About')
  const total = COURSES.reduce((sum, course) => sum + courseEntries(course).length, 0)
  return (
    <main className="mx-auto max-w-2xl px-5 pt-6 pb-16">
      <BackLink to="/">All languages</BackLink>
      <h1 className="mt-4 text-4xl font-bold">About Lugha</h1>
      <div className="mt-4 max-w-prose space-y-4 text-lg">
        <p>
          Lugha teaches Giriama, Kikuyu and Luo, {total} words and phrases in all, in lessons of a few minutes. “Lugha”
          is Swahili for “language”.
        </p>
        <h2 className="pt-4 text-2xl font-bold">How it works</h2>
        <p>
          Each lesson introduces a few words, then asks for them in different ways. Words you miss come back before the
          lesson ends. After that, a word returns after 1, 3, 7, 14 and 30 days, as long as you keep getting it right.
        </p>
        <h2 className="pt-4 text-2xl font-bold">Can I trust the words?</h2>
        <p>
          They come from the published sources below, and the word list shows where each one was found. No fluent speaker
          has checked them yet. If you are one, you can check them here:
        </p>
        <ul className="space-y-1">
          {COURSES.map((course) => (
            <li key={course.id}>
              <Link to={`/${course.id}/check`} className={link}>Check the {course.name} words</Link>
            </li>
          ))}
        </ul>
        <h2 className="pt-4 text-2xl font-bold">Sound</h2>
        <p>
          Lugha has no recordings of its own yet. You can record a speaker you know, word by word, on the pages above.
          Lessons then play the recordings and ask what you heard.
        </p>
        <h2 className="pt-4 text-2xl font-bold">Privacy</h2>
        <p>There is no account and no tracking. Your progress and recordings stay in this browser unless you send them.</p>
        <h2 className="pt-4 text-2xl font-bold">Sources</h2>
        <ul className="space-y-1">
          {Object.values(SOURCES).map(({ label, url }) => (
            <li key={url}><a href={url} className={link}>{label}</a></li>
          ))}
        </ul>
        <p className="pt-4 text-base text-muted">
          Version {__APP_VERSION__}. The code is free to use and lives on <a href={REPOSITORY} className={link}>GitHub</a>.
        </p>
      </div>
    </main>
  )
}
