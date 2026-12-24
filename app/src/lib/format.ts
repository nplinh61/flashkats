import { dictionaries } from '../i18n'
import type { Lang } from '../i18n'

const LOCALES: Record<Lang, string> = { vi: 'vi-VN', en: 'en-GB', de: 'de-DE' }

export const localeOf = (lang: Lang): string => LOCALES[lang]

export function longDate(ms: number, lang: Lang): string {
  return new Date(ms).toLocaleDateString(LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long' })
}

export function greeting(lang: Lang, hour: number): string {
  const h = dictionaries[lang].home
  return hour < 12 ? h.greetMorning : hour < 18 ? h.greetAfternoon : h.greetEvening
}

export const toDateInput = (ms: number | null): string =>
  ms === null ? '' : new Date(ms).toISOString().slice(0, 10)

export const fromDateInput = (value: string): number | null =>
  value ? new Date(`${value}T12:00:00`).getTime() : null
