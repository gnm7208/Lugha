import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { startOffline } from './lib/offline'
import { loadRecordings } from './lib/recordings'
import { applyTheme } from './lib/theme'
import './index.css'
import './looks.css'

applyTheme()
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme)

// Only in production: the dev server's modules must never be cached.
if (import.meta.env.PROD) startOffline()

// Lessons ask which words have recordings as they start, so wait for the list, but not for long.
const patience = new Promise((resolve) => setTimeout(resolve, 500))
void Promise.race([loadRecordings(), patience]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ErrorBoundary>
    </StrictMode>,
  ),
)
