import { useSyncExternalStore } from 'react'
import type { Lang } from '../i18n'

export type Mode = 'light' | 'dark' | 'auto'

export interface Settings {
  lang: Lang
  theme: string
  mode: Mode
  newPerDay: number
  dailyGoal: number
  mascotName: string
  googleClientId: string
  lastSync: number | null
  celebrate: boolean
  autoSpeak: boolean
  /** Read with the built-in eSpeak voice, which is not muted by the iPhone silent switch. */
  offlineVoice: boolean
  /** Daily reminder time as "HH:MM". Empty means no reminder. */
  reminderTime: string
  /** Day key of the last goal celebration, so it shows once per day. */
  goalDay: number | null
}

export interface ThemeColors {
  id: string
  color: string
  soft: string
  ink: string
}

export const THEMES: ThemeColors[] = [
  { id: 'cam', color: '#F4923F', soft: 'light-dark(#FDEBDA,#3B2616)', ink: 'light-dark(#A9500C,#FFB877)' },
  { id: 'lavender', color: '#A58BEB', soft: 'light-dark(#ECE7FB,#2C2644)', ink: 'light-dark(#5643A0,#C6B8F6)' },
  { id: 'mint', color: '#5CC49A', soft: 'light-dark(#DDF3E9,#1C3A2F)', ink: 'light-dark(#1C6A4F,#8FDBBE)' },
  { id: 'peach', color: '#F08AA2', soft: 'light-dark(#FCE4E8,#45222A)', ink: 'light-dark(#A2354F,#F4A9BA)' },
  { id: 'sky', color: '#6FA8E6', soft: 'light-dark(#E2EEFB,#1C2F45)', ink: 'light-dark(#2B5C93,#A9CBF2)' },
  { id: 'butter', color: '#E9BE3F', soft: 'light-dark(#FFF2C9,#3A321E)', ink: 'light-dark(#835F08,#F0D27E)' },
]

const KEY = 'flashkats.settings'

function detectLang(): Lang {
  const code = navigator.language.slice(0, 2)
  return code === 'de' || code === 'en' ? code : 'vi'
}

const defaults = (): Settings => ({
  lang: detectLang(), theme: 'cam', mode: 'auto', newPerDay: 20, dailyGoal: 20, mascotName: 'Cami', googleClientId: '', lastSync: null,
  celebrate: true, autoSpeak: false, offlineVoice: false, reminderTime: '', goalDay: null,
})

function load(): Settings {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return defaults()
  }
}

let current = load()
const listeners = new Set<() => void>()

export function applySettings(s: Settings): void {
  const root = document.documentElement
  const theme = THEMES.find((t) => t.id === s.theme) ?? THEMES[0]
  root.style.setProperty('--primary', theme.color)
  root.style.setProperty('--primary-soft', theme.soft)
  root.style.setProperty('--primary-ink', theme.ink)
  if (s.mode === 'auto') root.removeAttribute('data-theme')
  else root.dataset.theme = s.mode
  root.lang = s.lang
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.color)
}

export function updateSettings(patch: Partial<Settings>): void {
  current = { ...current, ...patch }
  localStorage.setItem(KEY, JSON.stringify(current))
  applySettings(current)
  listeners.forEach((l) => l())
}

export const getSettings = (): Settings => current

export function useSettings(): Settings {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => current,
  )
}
