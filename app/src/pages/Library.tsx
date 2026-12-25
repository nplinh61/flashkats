import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { DeckSheet } from '../components/DeckSheet'
import { useOverview, type Overview } from '../db/queries'
import { importDeck } from '../db/share'
import { deckCounts, newRoom } from '../db/study'
import { masteryOf } from '../db/stats'
import type { Deck } from '../db/types'
import { useSettings } from '../lib/settings'
import { useT } from '../lib/useT'

function DeckTile({ deck, data }: { deck: Deck; data: Overview }) {
  const { t, f } = useT()
  const { newPerDay } = useSettings()
  const cards = data.cards.filter((c) => c.deckId === deck.id)
  const now = Date.now()
  const { fresh, learning, due } = deckCounts(cards, newRoom(data.cards, newPerDay, now), now)
  const counts = [
    fresh > 0 && { kind: 'new', text: f(t.library.fresh, { n: fresh }) },
    learning > 0 && { kind: 'learn', text: f(t.library.learning, { n: learning }) },
    due > 0 && { kind: 'due', text: f(t.library.due, { n: due }) },
  ].filter((c): c is { kind: string; text: string } => c !== false)
  const mastery = masteryOf(cards)
  return (
    <Link to={`/deck/${deck.id}`} className="card deck">
      <div className={`cover ${deck.tint}`}>
        {deck.glyph}
        <span className="st">{counts.length > 0
            ? counts.map((c, i) => <span key={c.kind} className={`cnt cnt-${c.kind}`}>{i > 0 && <i className="sep"> · </i>}{c.text}</span>)
            : t.library.allDone}</span>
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

export function Library() {
  const { t, f } = useT()
  const fileRef = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')
  const data = useOverview()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [folder, setFolder] = useState<string>('all')
  if (!data) return null

  const creating = params.get('new') === '1'
  const q = query.trim().toLowerCase()
  async function onImport(file: File | undefined) {
    if (!file) return
    try {
      const deck = await importDeck(await file.text())
      setNote(f(t.more.share.imported, { name: deck.name }))
    } catch {
      setNote(t.more.share.bad)
    }
    setTimeout(() => setNote(''), 3000)
  }

  const shown = data.decks
    .filter((d) => (folder === 'all' ? true : folder === 'pinned' ? d.pinned : d.folderId === folder))
    .filter((d) => d.name.toLowerCase().includes(q))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)

  return (
    <div className="page">
      <header className="top">
        <h1 className="lt">{t.library.title}</h1>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => { void onImport(e.target.files?.[0]); e.target.value = '' }} />
        <button className="btn btn-s sm" style={{ marginLeft: 'auto', marginRight: 8 }} onClick={() => fileRef.current?.click()}>{t.more.share.import}</button>
        <button className="btn btn-p" style={{ width: 44, height: 44, padding: 0, borderRadius: 14 }} data-tip={t.library.newDeck} aria-label={t.library.newDeck} onClick={() => setParams({ new: '1' })}>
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
      {note && <div className="toast" role="status">{note}</div>}
      {creating && <DeckSheet data={data} onClose={() => setParams({})} />}
    </div>
  )
}
