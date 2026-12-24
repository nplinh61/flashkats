import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { createDeck, createFolder } from '../db/decks'
import { useOverview, type Overview } from '../db/queries'
import { isNew } from '../db/study'
import { masteryOf } from '../db/stats'
import type { Deck, Tint } from '../db/types'
import { fromDateInput } from '../lib/format'
import { endOfDay } from '../lib/time'
import { useT } from '../lib/useT'

const TINTS: Tint[] = ['mint', 'lilac', 'sky', 'rose', 'butter', 'peach']

function DeckTile({ deck, data }: { deck: Deck; data: Overview }) {
  const { t, f } = useT()
  const cards = data.cards.filter((c) => c.deckId === deck.id)
  const end = endOfDay(Date.now())
  const due = cards.filter((c) => !isNew(c) && c.due <= end).length
  const mastery = masteryOf(cards)
  return (
    <Link to={`/deck/${deck.id}`} className="card deck">
      <div className={`cover ${deck.tint}`}>
        {deck.glyph}
        <span className="st">{due > 0 ? f(t.library.due, { n: due }) : t.library.allDone}</span>
        {deck.pinned && <Icon name="pin" small />}
      </div>
      <div className="info">
        <span className="ttl">{deck.name}</span>
        <span className="meta">{f(t.library.cardsMastery, { n: cards.length, m: mastery })}</span>
        <div className="bar"><i style={{ width: `${mastery}%` }} /></div>
      </div>
    </Link>
  )
}

function NewDeckSheet({ data, onClose }: { data: Overview; onClose: () => void }) {
  const { t } = useT()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [tint, setTint] = useState<Tint>(TINTS[data.decks.length % TINTS.length])
  const [folderId, setFolderId] = useState('')
  const [newFolder, setNewFolder] = useState('')
  const [exam, setExam] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const folder = newFolder.trim() ? await createFolder(newFolder) : null
    const deck = await createDeck({ name, tint, folderId: folder?.id ?? (folderId || null), examDate: fromDateInput(exam) })
    navigate(`/deck/${deck.id}`)
  }

  return (
    <Sheet title={t.library.newDeck} onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <label className="field"><input autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.library.deckName} aria-label={t.library.deckName} /></label>
        <div className="chips" aria-label={t.library.color}>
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
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-s" onClick={onClose} style={{ flex: 1 }}>{t.common.cancel}</button>
          <button type="submit" className="btn btn-p" style={{ flex: 1 }}>{t.common.create}</button>
        </div>
      </form>
    </Sheet>
  )
}

export function Library() {
  const { t } = useT()
  const data = useOverview()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [folder, setFolder] = useState<string>('all')
  if (!data) return null

  const creating = params.get('new') === '1'
  const q = query.trim().toLowerCase()
  const shown = data.decks
    .filter((d) => (folder === 'all' ? true : folder === 'pinned' ? d.pinned : d.folderId === folder))
    .filter((d) => d.name.toLowerCase().includes(q))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)

  return (
    <div className="page">
      <header className="top">
        <h1 className="lt">{t.library.title}</h1>
        <button className="btn btn-p" style={{ width: 44, height: 44, padding: 0, borderRadius: 14 }} aria-label={t.library.newDeck} onClick={() => setParams({ new: '1' })}>
          <Icon name="plus" />
        </button>
      </header>
      <label className="field">
        <Icon name="search" small />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.library.searchPlaceholder} aria-label={t.library.searchPlaceholder} />
      </label>
      <div className="chips" role="tablist">
        <button role="tab" className={`chip${folder === 'all' ? ' on' : ''}`} onClick={() => setFolder('all')}>{t.common.all}</button>
        <button role="tab" className={`chip${folder === 'pinned' ? ' on' : ''}`} onClick={() => setFolder('pinned')}>{t.library.pinned}</button>
        {data.folders.map((fo) => (
          <button role="tab" key={fo.id} className={`chip${folder === fo.id ? ' on' : ''}`} onClick={() => setFolder(fo.id)}>{fo.name}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="sub" style={{ textAlign: 'center' }}>{t.library.empty}</p> : (
        <div className="grid">{shown.map((d) => <DeckTile key={d.id} deck={d} data={data} />)}</div>
      )}
      {creating && <NewDeckSheet data={data} onClose={() => setParams({})} />}
    </div>
  )
}
