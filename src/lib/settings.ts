import { isRecord, parseJson } from './json'
import { createStore } from './store'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  theme: Theme
  dailyGoal: number
  sounds: boolean
  /** Off swaps typed answers for multiple choice. */
  typing: boolean
}

export const THEMES: Theme[] = ['system', 'light', 'dark']
export const GOALS = [10, 20, 40, 60]
export const DEFAULTS: Settings = { theme: 'system', dailyGoal: 20, sounds: true, typing: true }

export function cleanSettings(data: unknown): Settings {
  if (!isRecord(data)) return DEFAULTS
  const { theme, dailyGoal, sounds, typing } = data as Partial<Settings>
  return {
    theme: THEMES.includes(theme!) ? theme! : DEFAULTS.theme,
    dailyGoal: GOALS.includes(dailyGoal!) ? dailyGoal! : DEFAULTS.dailyGoal,
    sounds: typeof sounds === 'boolean' ? sounds : DEFAULTS.sounds,
    typing: typeof typing === 'boolean' ? typing : DEFAULTS.typing,
  }
}

export const settingsStore = createStore('lugha.settings', (raw) => cleanSettings(parseJson(raw)))
export const useSettings = settingsStore.use
export const changeSettings = (change: Partial<Settings>) => settingsStore.update((now) => ({ ...now, ...change }))
