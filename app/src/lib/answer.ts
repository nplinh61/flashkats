export type Match = 'exact' | 'close' | 'wrong'

const GERMAN: [RegExp, string][] = [[/ae/g, 'a'], [/oe/g, 'o'], [/ue/g, 'u'], [/ss/g, 's']]

/** Lowercase, drop accents, German umlauts and the ending punctuation, and squeeze spaces. */
export function normalize(text: string): string {
  const base = text.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
  const folded = GERMAN.reduce((s, [re, to]) => s.replace(re, to), base)
  return folded
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/\s+/g, ' ').trim().replace(/[.,;:!?]+$/g, '')
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

/** Exact after normalizing, close when only one character differs in a longer answer. */
export function matchAnswer(input: string, answer: string): Match {
  const a = normalize(input)
  const b = normalize(answer)
  if (a === b) return 'exact'
  if (b.length >= 5 && a.length > 0 && distance(a, b) <= 1) return 'close'
  return 'wrong'
}
