import type { Lang } from '../i18n'
import { dictionaries, fill } from '../i18n'
import type { Dict } from '../i18n/vi'
import { useSettings } from './settings'

export interface Translator {
  t: Dict
  /** Fill {name} markers in a string */
  f: (template: string, vars?: Record<string, string | number>) => string
  lang: Lang
}

export function useT(): Translator {
  const { lang } = useSettings()
  return { t: dictionaries[lang], f: fill, lang }
}
