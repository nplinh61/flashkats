export type MathPart = { math: boolean; text: string }

/** Split text into plain parts and $...$ formulas. $$...$$ counts as a formula too. */
export function mathParts(text: string): MathPart[] {
  const parts: MathPart[] = []
  let last = 0
  for (const m of text.matchAll(/\$\$(.+?)\$\$|\$([^$\n]+?)\$/g)) {
    if (m.index > last) parts.push({ math: false, text: text.slice(last, m.index) })
    parts.push({ math: true, text: m[1] ?? m[2] })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ math: false, text: text.slice(last) })
  return parts
}

export const hasMath = (text: string): boolean => mathParts(text).some((p) => p.math)
