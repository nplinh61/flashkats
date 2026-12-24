import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { pruneImages } from './db/images'
import { applySettings, getSettings } from './lib/settings'
import { autoSync } from './sync/auto'
import './styles/theme.css'
import './styles/app.css'

void pruneImages()

applySettings(getSettings())
if (import.meta.env.DEV && location.search.includes('demo')) void import('./lib/demo').then((m) => m.seedDemo())
void autoSync()
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
