import { Download, FolderOpen, Smartphone } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { BackLink } from '../components/BackLink'
import { Button, secondary } from '../components/Button'
import { ConfirmButton } from '../components/ConfirmButton'
import { Pills } from '../components/Pills'
import { COURSES } from '../data'
import { addProgress, progressStore, resetCourse, useProgress } from '../hooks/useProgress'
import { useTitle } from '../hooks/useTitle'
import { createBackup, downloadFile, fileName, readBackup } from '../lib/backup'
import { checksStore } from '../lib/checks'
import { install, useInstallState } from '../lib/install'
import { useOffline } from '../lib/offline'
import { EMPTY } from '../lib/progress'
import { deleteAllRecordings, importRecordings } from '../lib/recordings'
import { changeSettings, DEFAULTS, settingsStore, useSettings, type Theme } from '../lib/settings'
import { playSound } from '../lib/sound'
import { dropAllUnfinished, dropCourseUnfinished } from '../lib/unfinished'

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Same as my device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

const GOAL_OPTIONS = [
  { value: 10, label: '10, one lesson' },
  { value: 20, label: '20, two lessons' },
  { value: 40, label: '40, four lessons' },
  { value: 60, label: '60, six lessons' },
]

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line py-7">
    <h2 className="text-2xl font-bold">{title}</h2>
    <div className="mt-4 space-y-6">{children}</div>
  </section>
)

function Switch({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6">
      <span>
        <span className="block text-lg font-semibold">{label}</span>
        <span className="block text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="relative h-8 w-14 shrink-0 cursor-pointer appearance-none rounded-full bg-edge transition-colors duration-150 before:absolute before:top-1 before:left-1 before:size-6 before:rounded-full before:bg-white before:transition-transform before:duration-150 checked:bg-accent checked:before:translate-x-6"
      />
    </label>
  )
}

export function SettingsPage() {
  useTitle('Settings')
  const settings = useSettings()
  const progress = useProgress()
  const offline = useOffline()
  const installState = useInstallState()
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string }>()
  const started = COURSES.filter((course) => progress.courses[course.id])
  const NOT_SAVED = { ok: false, text: 'Your browser would not save that. Its storage may be full or blocked.' }

  function saveBackup() {
    const now = new Date()
    downloadFile(fileName('backup', now), createBackup({ progress, settings, checks: checksStore.get() }, now))
    setMessage({ ok: true, text: 'Backup saved to your downloads. It does not include voice recordings.' })
  }

  async function openFile(chosen: File) {
    const text = await chosen.text()
    const backup = readBackup(text)
    if (backup) {
      const saved = addProgress(backup.progress)
      settingsStore.update(() => backup.settings)
      checksStore.update((mine) => ({ ...backup.checks, ...mine }))
      setMessage(saved ? { ok: true, text: 'Backup added to the progress on this device.' } : NOT_SAVED)
      return
    }
    const clips = await importRecordings(text, COURSES)
    if (clips === undefined) setMessage({ ok: false, text: 'That is not a Lugha file. Choose a backup or a recordings file.' })
    else if (clips === 0) setMessage({ ok: false, text: 'No recordings could be added from that file.' })
    else setMessage({ ok: true, text: `Added ${clips} ${clips === 1 ? 'recording' : 'recordings'}. You will hear them in lessons.` })
  }

  async function deleteEverything() {
    dropAllUnfinished()
    checksStore.update(() => ({}))
    settingsStore.update(() => DEFAULTS)
    const saved = progressStore.update(() => EMPTY)
    try {
      await deleteAllRecordings()
      setMessage(saved ? { ok: true, text: 'Everything was deleted from this device.' } : NOT_SAVED)
    } catch {
      setMessage({ ok: false, text: 'Your progress was deleted, but the recordings could not be.' })
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 pt-6 pb-16">
      <BackLink to="/">All languages</BackLink>
      <h1 className="mt-4 mb-6 text-4xl font-bold">Settings</h1>

      <Section title="Lessons">
        <Pills
          legend="Points to aim for each day"
          name="goal"
          value={settings.dailyGoal}
          options={GOAL_OPTIONS}
          onChange={(dailyGoal) => changeSettings({ dailyGoal })}
        />
        <Switch
          label="Sounds"
          hint="A short tune for right and wrong answers."
          checked={settings.sounds}
          onChange={(sounds) => {
            changeSettings({ sounds })
            playSound('right')
          }}
        />
        <Switch
          label="Typing questions"
          hint="Turn this off to choose from a list instead."
          checked={settings.typing}
          onChange={(typing) => changeSettings({ typing })}
        />
      </Section>

      <Section title="App">
        <Pills
          legend="Look"
          name="look"
          value={settings.look}
          options={[{ value: 'classic', label: 'Classic' }, { value: 'poster', label: 'Poster' }]}
          onChange={(look) => changeSettings({ look })}
        />
        <Pills
          legend="Colours"
          name="theme"
          value={settings.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => changeSettings({ theme })}
        />
        <div>
          <h3 className="text-lg font-semibold">Install</h3>
          <p className="text-muted">
            {
              {
                installed: 'Lugha is installed on this device.',
                ready: 'Add Lugha to your apps, so it opens like any other.',
                ios: 'In Safari, press Share, then Add to Home Screen.',
                manual: 'Open your browser menu and look for Install or Add to Home screen.',
              }[installState]
            }
          </p>
          {installState === 'ready' && (
            <Button onClick={install} className="mt-3">
              <Smartphone aria-hidden className="size-5" /> Install Lugha
            </Button>
          )}
        </div>
        <div>
          <h3 className="text-lg font-semibold">Offline</h3>
          <p className="text-muted">
            {
              {
                unavailable: 'Lessons need a connection in this browser.',
                preparing: 'Saving the lessons to this device.',
                ready: 'All lessons are saved on this device.',
                updated: 'A new version is ready. Reload the page to use it.',
              }[offline]
            }
          </p>
        </div>
      </Section>

      <Section title="Your data">
        <p className="text-muted">
          Your progress lives only in this browser. Save a backup now and then, or to move to another phone.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={saveBackup}>
            <Download aria-hidden className="size-5" /> Save a backup
          </Button>
          <button type="button" onClick={() => file.current?.click()} className={secondary}>
            <FolderOpen aria-hidden className="size-5" /> Open a Lugha file
          </button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            aria-label="Lugha file"
            hidden
            onChange={(event) => {
              const chosen = event.target.files?.[0]
              // Cleared, so choosing the same file again still counts as a change.
              if (chosen) void openFile(chosen).then(() => file.current && (file.current.value = ''))
            }}
          />
        </div>
        <p role="status" className={`font-medium empty:my-0 ${message?.ok === false ? 'text-bad' : 'text-good'}`}>
          {message?.text}
        </p>
        {started.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold">Start a language again</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {started.map((course) => (
                <ConfirmButton
                  key={course.id}
                  label={`Reset ${course.name}`}
                  title={`Reset ${course.name}?`}
                  text={`Your ${course.name} lessons and word strengths will be deleted. Points and streak stay. This cannot be undone.`}
                  confirm="Reset"
                  onConfirm={() => {
                    dropCourseUnfinished(course.id)
                    setMessage(resetCourse(course.id) ? { ok: true, text: `${course.name} was reset.` } : NOT_SAVED)
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div>
          <h3 className="mb-3 text-lg font-semibold">Clear this device</h3>
          <ConfirmButton
            label="Delete everything"
            title="Delete everything?"
            text="All progress, settings, corrections and recordings will be deleted from this device. This cannot be undone."
            confirm="Delete"
            onConfirm={() => void deleteEverything()}
          />
        </div>
      </Section>
    </main>
  )
}
