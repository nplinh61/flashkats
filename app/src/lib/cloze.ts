export type ClozePart = { blank: boolean; text: string }

const BLANK = /\{\{(.+?)\}\}/g

export const hasCloze = (text: string): boolean => /\{\{.+?\}\}/.test(text)

/** Split text like "Hanoi is the capital of {{Vietnam}}" into plain parts and blanks. */
export function clozeParts(text: string): ClozePart[] {
  const parts: ClozePart[] = []
  let last = 0
  for (const m of text.matchAll(BLANK)) {
    if (m.index > last) parts.push({ blank: false, text: text.slice(last, m.index) })
    parts.push({ blank: true, text: m[1] })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ blank: false, text: text.slice(last) })
  return parts
}

/** The text with every blank filled in. */
export const clozeFilled = (text: string): string => text.replace(BLANK, '$1')

export const clozeAnswers = (text: string): string[] => [...text.matchAll(BLANK)].map((m) => m[1])

/** The text with every blank shown as "[...]", for lists and previews. */
export const clozeMasked = (text: string): string => text.replace(BLANK, '[...]')
