export interface PastedCard { front: string; back: string }

const SEPARATOR = '::'

/** One card per line, written as "question :: answer". Lines without a pair are skipped. */
export function parsePasted(text: string): PastedCard[] {
  return text.split(/\r?\n/).flatMap((line) => {
    const at = line.indexOf(SEPARATOR)
    if (at < 0) return []
    const front = line.slice(0, at).trim()
    const back = line.slice(at + SEPARATOR.length).trim()
    return front && back ? [{ front, back }] : []
  })
}
