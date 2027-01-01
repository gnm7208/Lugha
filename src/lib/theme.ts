import { settingsStore } from './settings'

/** index.html does the same before the first paint. Keep the two in step. */
export function applyTheme() {
  const { theme, look } = settingsStore.get()
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  const paper = look === 'poster' ? { light: '#f5f1e7', dark: '#141210' } : { light: '#f5f7f9', dark: '#10161f' }
  document.documentElement.dataset.look = look
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper[dark ? 'dark' : 'light'])
}
