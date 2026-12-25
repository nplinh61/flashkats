import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import { Sheet } from './Sheet'
import { createDeck, createFolder, defaultGlyph, updateDeck } from '../db/decks'
import type { Overview } from '../db/queries'
import type { Deck, Tint } from '../db/types'
import { LANGS, type Lang } from '../i18n'
import { fromDateInput, toDateInput } from '../lib/format'
import { useT } from '../lib/useT'

export const TINTS: Tint[] = ['mint', 'lilac', 'sky', 'rose', 'butter', 'peach']

interface Props {
  data: Overview
  /** When given, the sheet edits this deck. Otherwise it creates a new one. */
  deck?: Deck
  onClose: () => void
}

export function DeckSheet({ data, deck, onClose }: Props) {
  const { t } = useT()
  const navigate = useNavigate()
  const [name, setName] = useState(deck?.name ?? '')
  const [tint, setTint] = useState<Tint>(deck?.tint ?? TINTS[data.decks.length % TINTS.length])
  const [folderId, setFolderId] = useState(deck?.folderId ?? '')
  const [newFolder, setNewFolder] = useState('')
  const [speakFront, setSpeakFront] = useState<Lang | ''>(deck?.speakFront ?? '')
  const [speakBack, setSpeakBack] = useState<Lang | ''>(deck?.speakBack ?? '')
  const [exam, setExam] = useState(toDateInput(deck?.examDate ?? null))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const folder = newFolder.trim() ? await createFolder(newFolder) : null
    const input = { name, tint, folderId: folder?.id ?? (folderId || null), examDate: fromDateInput(exam), speakFront: speakFront || null, speakBack: speakBack || null }
    if (!deck) {
      const created = await createDeck(input)
      navigate(`/deck/${created.id}`)
      return
    }
    // Keep a custom glyph, but follow the name while it is still the automatic one.
    const glyph = deck.glyph === defaultGlyph(deck.name) ? defaultGlyph(name) : deck.glyph
    await updateDeck(deck.id, { ...input, name: name.trim(), glyph })
    onClose()
  }

  return (
    <Sheet title={deck ? t.deck.editDeck : t.library.newDeck} onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <label className="field"><input autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.library.deckName} aria-label={t.library.deckName} /></label>
        <div className="chips" aria-label={t.library.color} style={{ margin: 0, padding: 4 }}>
          {TINTS.map((c) => (
            <button type="button" key={c} className={`ico ${c}`} aria-label={c} aria-pressed={c === tint} onClick={() => setTint(c)}
              style={{ border: 0, boxShadow: c === tint ? '0 0 0 2px var(--bg), 0 0 0 4px var(--primary)' : 'none' }}>{c === tint ? <Icon name="check" small /> : ''}</button>
          ))}
        </div>
        <label className="field">
          <select value={folderId} onChange={(e) => setFolderId(e.target.value)} aria-label={t.library.folder}>
            <option value="">{t.library.folder}: {t.library.noFolder}</option>
            {data.folders.map((fo) => <option key={fo.id} value={fo.id}>{fo.name}</option>)}
          </select>
        </label>
        <label className="field"><input value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder={t.library.newFolder} aria-label={t.library.newFolder} /></label>
        <label className="field"><span style={{ whiteSpace: 'nowrap' }}>{t.library.examDate}</span><input type="date" value={exam} onChange={(e) => setExam(e.target.value)} style={{ textAlign: 'right' }} /></label>
        {([['front', speakFront, setSpeakFront], ['back', speakBack, setSpeakBack]] as const).map(([side, value, set]) => (
          <label className="field" key={side}>
            <select value={value} onChange={(e) => set(e.target.value as Lang | '')} aria-label={t.extras.speech[side]}>
              <option value="">{t.extras.speech[side]}: {t.extras.speech.detect}</option>
              {LANGS.map((l) => <option key={l.id} value={l.id}>{t.extras.speech[side]}: {l.label}</option>)}
            </select>
          </label>
        ))}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-s" onClick={onClose} style={{ flex: 1 }}>{t.common.cancel}</button>
          <button type="submit" className="btn btn-p" style={{ flex: 1 }}>{deck ? t.common.save : t.common.create}</button>
        </div>
      </form>
    </Sheet>
  )
}
