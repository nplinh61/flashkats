import type { Lang } from '../i18n'

/** Letters that only Vietnamese uses, so one of them settles it. */
const VIETNAMESE = /[ăâđêôơưàảãạằắẳẵặầấẩẫậềếểễệìỉĩịòỏõọồốổỗộờớởỡợùủũụừứửữựỳỷỹỵ]/g
const GERMAN_LETTERS = /[äöüß]/g
const WORDS: Record<'de' | 'en', Set<string>> = {
  de: new Set('der die das den dem des ein eine einen einem einer und oder ist sind nicht mit von zu auf für im ich du er sie es wir ihr wird haben hat kein aber auch wie wo wer warum wenn dass noch nur'.split(' ')),
  en: new Set('the and of to is are what which how does do that this with for you it be an or not from by on at as can will have has'.split(' ')),
}

const count = (text: string, re: RegExp): number => text.match(re)?.length ?? 0
const hits = (words: string[], set: Set<string>): number => words.filter((w) => set.has(w)).length

/**
 * Guesses the language of a short card text from its letters and common words.
 * Returns null when the text gives no clear sign, for example a single plain word.
 */
export function detectLang(text: string): Lang | null {
  const lower = text.toLowerCase().replace(/\{\{|\}\}/g, ' ')
  const words = lower.split(/[^\p{L}]+/u).filter(Boolean)
  const score: Record<Lang, number> = {
    vi: count(lower, VIETNAMESE) * 3,
    de: count(lower, GERMAN_LETTERS) * 3 + hits(words, WORDS.de),
    en: hits(words, WORDS.en),
  }
  const [best, second] = (Object.entries(score) as [Lang, number][]).sort((a, b) => b[1] - a[1])
  return best[1] > 0 && best[1] > second[1] ? best[0] : null
}

/** A language set on the deck wins. Otherwise the text decides, and English is the last resort. */
export function resolveLang(text: string, override?: Lang | null): Lang {
  return override ?? detectLang(text) ?? 'en'
}
