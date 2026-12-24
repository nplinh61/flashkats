import { useMemo, useState } from 'react'
import { Sheet } from './Sheet'
import { createCard } from '../db/cards'
import { parsePasted } from '../lib/paste'
import { useT } from '../lib/useT'

interface Props { deckId: string; onClose: () => void; onDone: (count: number) => void }

/** Paste "question :: answer" lines, check the preview, then create many cards at once. */
export function PasteSheet({ deckId, onClose, onDone }: Props) {
  const { t, f } = useT()
  const [text, setText] = useState('')
  const [skipped, setSkipped] = useState<Set<number>>(new Set())
  const rows = useMemo(() => parsePasted(text), [text])
  const chosen = rows.filter((_, i) => !skipped.has(i))

  function toggle(i: number) {
    const next = new Set(skipped)
    if (!next.delete(i)) next.add(i)
    setSkipped(next)
  }

  async function create() {
    for (const row of chosen) await createCard({ deckId, ...row })
    onDone(chosen.length)
  }

  return (
    <Sheet title={t.modes.paste.title} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p className="sub">{t.modes.paste.hint}</p>
        <label className="field" style={{ height: 'auto', alignItems: 'stretch' }}>
          <textarea autoFocus rows={5} value={text} onChange={(e) => { setText(e.target.value); setSkipped(new Set()) }}
            placeholder={t.modes.paste.placeholder} aria-label={t.modes.paste.title} style={{ width: '100%', resize: 'vertical', border: 0, outline: 0, background: 'none', color: 'var(--ink)', font: 'inherit', padding: '10px 0' }} />
        </label>
        {rows.length > 0 && (
          <div className="list plain" style={{ maxHeight: 220, overflow: 'auto' }}>
            {rows.map((r, i) => (
              <label className="row" key={i} style={{ opacity: skipped.has(i) ? 0.45 : 1 }}>
                <input type="checkbox" checked={!skipped.has(i)} onChange={() => toggle(i)} style={{ accentColor: 'var(--primary)' }} />
                <span className="grow">
                  <span className="ttl" style={{ display: 'block' }}>{r.front}</span>
                  <span className="meta">{r.back}</span>
                </span>
              </label>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-s" onClick={onClose} style={{ flex: 1 }}>{t.common.cancel}</button>
          <button type="button" className="btn btn-p" disabled={chosen.length === 0} onClick={create} style={{ flex: 1, opacity: chosen.length ? 1 : 0.5 }}>
            {chosen.length ? f(t.modes.paste.create, { n: chosen.length }) : t.modes.paste.none}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
