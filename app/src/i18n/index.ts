import { de } from './de'
import { en } from './en'
import { vi, type Dict } from './vi'

export type Lang = 'vi' | 'en' | 'de'
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'vi', label: 'Tiếng Việt' },
  { id: 'en', label: 'English' },
  { id: 'de', label: 'Deutsch' },
]
export const dictionaries: Record<Lang, Dict> = { vi, en, de }

export function fill(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}
