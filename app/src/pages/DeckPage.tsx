import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DeckSheet } from '../components/DeckSheet'
import { PasteSheet } from '../components/PasteSheet'
import { Icon } from '../components/Icon'
import { db } from '../db/db'
import { deleteDeck, updateDeck } from '../db/decks'
import { importCsv } from '../db/cards'
import { exportDeck } from '../db/share'
import { useOverview } from '../db/queries'
import { isNew } from '../db/study'
import { KNOWN_INTERVAL, masteryOf } from '../db/stats'
import type { Card } from '../db/types'
import { clozeAnswers, clozeMasked } from '../lib/cloze'
import { isLeech } from '../lib/leech'
import { daysUntil, endOfDay } from '../lib/time'
import { useT } from '../lib/useT'

type Status = 'new' | 'learning' | 'known'
const STATUS_TINT: Record<Status, string> = { new: 'sky', learning: 'butter', known: 'mint' }
const statusOf = (c: Card): Status => (isNew(c) ? 'new' : c.interval >= KNOWN_INTERVAL ? 'known' : 'learning')

export function DeckPage() {
  const { t, f } = useT()
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const data = useOverview()
  const fileRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState(false)
  const [pasting, setPasting] = useState(false)
  const [onlyLeech, setOnlyLeech] = useState(false)
  const exams = useLiveQuery(() => db.exams.where('deckId').equals(id).sortBy('at').then((all) => all.slice(-12)), [id]) ?? []
  if (!data) return null

  const deck = data.decks.find((d) => d.id === id)
  if (!deck) return <div className="page"><Link to="/library" className="link">{t.common.back}</Link></div>

  const cards = data.cards.filter((c) => c.deckId === id)
  const end = endOfDay(Date.now())
  const due = cards.filter((c) => !isNew(c) && c.due <= end).length
  const known = cards.filter((c) => c.interval >= KNOWN_INTERVAL).length
  const mastery = masteryOf(cards)
  const leeches = cards.filter(isLeech).length
  const folder = data.folders.find((fo) => fo.id === deck.folderId)
  const q = query.trim().toLowerCase()
  const shown = cards.filter((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q)).filter((c) => !onlyLeech || isLeech(c)).sort((a, b) => b.createdAt - a.createdAt)
  const examDays = deck.examDate === null ? null : daysUntil(deck.examDate, Date.now())

  async function onImport(file: File | undefined) {
    if (!file) return
    const n = await importCsv(id, await file.text())
    setNote(f(t.deck.imported, { n }))
    setTimeout(() => setNote(''), 2500)
  }

  async function onDelete() {
    if (!confirm(t.common.confirmDelete)) return
    await deleteDeck(id)
    navigate('/library')
  }

  return (
    <div className="page">
      <div className="top">
        <Link to="/library" className="ibtn tip-l" data-tip={t.common.back} aria-label={t.common.back}><Icon name="back" /></Link>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="ibtn" data-tip={deck.pinned ? t.deck.unpin : t.deck.pin} aria-label={deck.pinned ? t.deck.unpin : t.deck.pin} onClick={() => updateDeck(id, { pinned: !deck.pinned })}><Icon name="pin" /></button>
          <button className="ibtn" data-tip={t.deck.editDeck} aria-label={t.deck.editDeck} onClick={() => setEditing(true)}><Icon name="edit" /></button>
          <button className="ibtn" data-tip={t.deck.deleteDeck} aria-label={t.deck.deleteDeck} onClick={onDelete}><Icon name="trash" /></button>
        </div>
      </div>

      <header style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span className={`ico ${deck.tint}`} style={{ width: 72, height: 72, borderRadius: 22, fontSize: 28 }}>{deck.glyph}</span>
        <div>
          {folder && <div className="fn">{folder.name}</div>}
          <h1 className="t2" style={{ fontSize: 28 }}>{deck.name}</h1>
        </div>
      </header>

      <div className="card trio s">
        <div><b className="num">{cards.length}</b><span className="fn">{t.deck.cardsCount}</span></div>
        <div><b className="num">{due}</b><span className="fn">{t.deck.dueCount}</span></div>
        <div><b className="num">{examDays !== null && examDays >= 0 ? examDays : '–'}</b><span className="fn">{t.deck.examIn}</span></div>
      </div>

      <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="top"><span className="hl">{f(t.deck.learned, { k: known, n: cards.length })}</span><b className="num">{mastery}%</b></div>
        <div className="bar"><i style={{ width: `${mastery}%`, background: 'var(--mint-fg)' }} /></div>
      </div>

      <Link to={`/study?deck=${id}`} className="btn btn-p" aria-disabled={cards.length === 0}>
        {due > 0 ? f(t.deck.studyDue, { n: due }) : t.deck.studyNone}
      </Link>

      <div style={{ display: 'flex', gap: 8 }}>
        <Link to={`/editor?deck=${id}`} className="btn btn-s" style={{ flex: 1 }}><Icon name="plus" small />{t.deck.addCard}</Link>
        <button className="btn btn-s" style={{ flex: 1 }} onClick={() => setPasting(true)}>{t.modes.paste.button}</button>
        <button className="btn btn-s" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>{t.deck.importCsv}</button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-s" style={{ flex: 1 }} disabled={cards.length === 0} onClick={() => void exportDeck(deck)}>{t.more.share.share}</button>
        <Link to={`/print/${id}`} className="btn btn-s" style={{ flex: 1 }} aria-disabled={cards.length === 0}>{t.more.share.print}</Link>
      </div>

      <section className="sec">
        <div className="sec-h"><h2>{t.deck.otherModes}</h2></div>
        <div className="list">
          {([['modeQuiz', 'sky', '?', 'quiz'], ['modeType', 'lilac', 'Aa', 'type'], ['modeMatch', 'mint', '⇄', 'match'], ['modeExam', 'rose', '✓', 'exam']] as const).map(([key, tint, g, mode]) => (
            <Link className="row" key={key} to={mode === 'exam' ? `/exam/${id}` : `/practice?mode=${mode}&deck=${id}`} aria-disabled={cards.length === 0}>
              <span className={`ico ${tint}`}>{g}</span>
              <span className="grow">
                <span className="ttl" style={{ display: 'block' }}>{t.deck[key]}</span>
                <span className="meta">{key === 'modeType' ? t.deck.modeTypeHint : mode === 'exam' ? t.more.exam.hint : t.modes.run.note}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {exams.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{t.more.exam.history}</h2><span className="fn">{f(t.more.exam.best, { n: Math.max(...exams.map((e) => Math.round((e.correct / e.total) * 100))) })}</span></div>
          <div className="exam-hist" role="img" aria-label={t.more.exam.history}>
            {exams.map((e) => {
              const p = Math.round((e.correct / e.total) * 100)
              return <i key={e.id} style={{ height: `${Math.max(6, p)}%` }} title={`${p}%`}><b className="num">{p}</b></i>
            })}
          </div>
        </section>
      )}

      <section className="sec">
        <div className="sec-h">
          <h2>{t.deck.cardsTitle}</h2>
          <span className="fn">{cards.length}</span>
        </div>
        <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv" hidden onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = '' }} />
        {cards.length > 6 && (
          <label className="field"><Icon name="search" small /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.deck.searchCards} aria-label={t.deck.searchCards} /></label>
        )}
        {leeches > 0 && (
          <div className="chips" style={{ margin: 0, padding: 0 }}>
            <button className={`chip ${onlyLeech ? '' : 'on'}`} onClick={() => setOnlyLeech(false)}>{t.extras.leech.all}</button>
            <button className={`chip ${onlyLeech ? 'on' : ''}`} onClick={() => setOnlyLeech(true)}>{f(t.extras.leech.filter, { n: leeches })}</button>
          </div>
        )}
        {cards.length === 0 ? <p className="sub" style={{ textAlign: 'center' }}>{t.deck.emptyCards}</p> : (
          <div className="list plain">
            {shown.map((c) => (
              <Link key={c.id} to={`/editor?card=${c.id}`} className="row">
                <span className="grow">
                  <span className="ttl" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.kind === 'cloze' ? clozeMasked(c.front) : c.front}</span>
                  <span className="meta" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.kind === 'cloze' ? clozeAnswers(c.front).join(', ') : c.back}</span>
                </span>
                {isLeech(c) && <span className="st rose">{t.extras.leech.badge}</span>}
                <span className={`st ${STATUS_TINT[statusOf(c)]}`}>{t.deck.status[statusOf(c)]}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
      {pasting && <PasteSheet deckId={id} onClose={() => setPasting(false)} onDone={(n) => { setPasting(false); setNote(f(t.modes.paste.created, { n })); setTimeout(() => setNote(''), 2500) }} />}
      {editing && <DeckSheet data={data} deck={deck} onClose={() => setEditing(false)} />}
      {note && <div className="toast" role="status">{note}</div>}
    </div>
  )
}
