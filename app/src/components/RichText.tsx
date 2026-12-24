import { useEffect, useState } from 'react'
import { clozeParts } from '../lib/cloze'
import { hasMath, mathParts } from '../lib/math'

type Katex = typeof import('katex').default

let loader: Promise<Katex> | null = null
/** KaTeX is large, so it loads only when a card really has a formula. */
const loadKatex = (): Promise<Katex> => (loader ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => m.default))

/** Plain text where $...$ is drawn as a formula. */
export function RichText({ text }: { text: string }) {
  const needsMath = hasMath(text)
  const [katex, setKatex] = useState<Katex | null>(null)
  useEffect(() => {
    if (needsMath) void loadKatex().then(setKatex)
  }, [needsMath])
  if (!needsMath) return <>{text}</>
  return (
    <>
      {mathParts(text).map((p, i) => {
        if (!p.math) return <span key={i}>{p.text}</span>
        if (!katex) return <span key={i}>{`$${p.text}$`}</span>
        return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.text, { throwOnError: false }) }} />
      })}
    </>
  )
}

/** Cloze text: blanks are hidden until reveal is true. */
export function ClozeText({ text, reveal }: { text: string; reveal: boolean }) {
  return (
    <>
      {clozeParts(text).map((p, i) => {
        if (!p.blank) return <RichText key={i} text={p.text} />
        return reveal
          ? <mark key={i} className="blank on"><RichText text={p.text} /></mark>
          : <span key={i} className="blank" aria-label="blank">&nbsp;</span>
      })}
    </>
  )
}
