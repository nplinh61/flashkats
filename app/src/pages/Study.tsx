import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Cami } from '../components/Cami'
import { Icon } from '../components/Icon'
import { db } from '../db/db'
import { buildPracticeQueue, buildQueue, review } from '../db/study'
import { daysAgo, reviewsPerDay, streakOf } from '../db/stats'
import type { Card } from '../db/types'
import type { Rating } from '../srs/types'
import { SKIN_BG, SKIN_SIZE } from '../lib/skins'
import { getSettings } from '../lib/settings'
import { useT } from '../lib/useT'

const RATE_STYLE: Record<Rating, string> = { 0: 'rose', 1: 'butter', 2: 'mint', 3: 'sky' }
const RATINGS: Rating[] = [0, 1, 2, 3]

interface Summary { total: number; ok: number; hard: Card[]; streak: number }

function Result({ summary, onAgain }: { summary: Summary; onAgain: () => void }) {
  const { t, f } = useT()
  const pct = summary.total === 0 ? 0 : Math.round((summary.ok / summary.total) * 100)
  return (
    <div className="page solo">
      <div className="top"><Link to="/" className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
      <div className="stage"><div className="glow" /><Cami pose="cheer" alt="Cami" /></div>
      <div style={{ textAlign: 'center' }}>
        <h1 className="t2" style={{ fontSize: 28 }}>{t.study.resultTitle}</h1>
        <p className="sub" style={{ marginTop: 6 }}>{f(t.study.resultBody, { ok: summary.ok, total: summary.total })}</p>
      </div>
      <div className="card trio">
        <div><b className="num">{summary.total}</b><span className="fn">{t.study.reviewed}</span></div>
        <div><b className="num">{pct}%</b><span className="fn">{t.study.recalled}</span></div>
        <div><b className="num">{summary.streak}</b><span className="fn">{f(t.home.streak, { n: '' }).trim()}</span></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
        {summary.hard.length > 0 && <button className="btn btn-p" onClick={onAgain}>{f(t.study.again, { n: summary.hard.length })}</button>}
        <Link to="/" className={`btn ${summary.hard.length > 0 ? 'btn-s' : 'btn-p'}`}>{t.study.home}</Link>
      </div>
    </div>
  )
}

export function Study() {
  const { t, f } = useT()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const deckId = params.get('deck') ?? undefined
  const practice = params.get('practice') === '1'
  const [queue, setQueue] = useState<Card[] | null>(null)
  const [cardTotal, setCardTotal] = useState(0)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState({ total: 0, ok: 0 })
  const hardRef = useRef(new Map<string, Card>())
  const [summary, setSummary] = useState<Summary | null>(null)

  useEffect(() => {
    setQueue(null)
    setIndex(0)
    setSummary(null)
    if (practice) buildPracticeQueue(deckId).then(setQueue)
    else buildQueue({ deckId, newPerDay: getSettings().newPerDay }).then(setQueue)
    buildPracticeQueue(deckId).then((all) => setCardTotal(all.length))
  }, [deckId, practice])

  const card = queue?.[index]
  const deck = useDeckName(card?.deckId)

  const finish = useCallback(async () => {
    const logs = await db.logs.where('at').aboveOrEqual(daysAgo(400)).toArray()
    setSummary({ ...stats, hard: [...hardRef.current.values()], streak: streakOf(reviewsPerDay(logs)) })
  }, [stats])

  const rate = useCallback(async (rating: Rating) => {
    if (!card || !queue) return
    // Extra practice never changes the review schedule.
    const next = practice ? card : await review(card, rating)
    if (rating <= 1) hardRef.current.set(card.id, next)
    setStats((s) => ({ total: s.total + 1, ok: s.ok + (rating >= 2 ? 1 : 0) }))
    setFlipped(false)
    if (rating === 0) setQueue([...queue, next])
    setIndex((i) => i + 1)
  }, [card, queue, practice])

  useEffect(() => {
    if (queue && queue.length > 0 && !card && !summary) void finish()
  }, [queue, card, summary, finish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card || (e.target as HTMLElement).closest('input,textarea,select')) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped(true) }
      else if (flipped && ['1', '2', '3', '4'].includes(e.key)) void rate((Number(e.key) - 1) as Rating)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, flipped, rate])

  function again() {
    const hard = summary!.hard
    hardRef.current = new Map()
    setStats({ total: 0, ok: 0 })
    setSummary(null)
    setIndex(0)
    setFlipped(false)
    setQueue(hard)
  }

  if (!queue) return null
  if (summary) return <Result summary={summary} onAgain={again} />
  if (queue.length === 0) {
    return (
      <div className="page solo">
        <div className="top"><Link to="/" className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
        <div className="empty">
          <Cami pose="sleep" />
          <p className="sub">{cardTotal > 0 ? t.study.emptyDone : t.study.empty}</p>
          {cardTotal > 0 && (
            <>
              <Link to={`/study?practice=1${deckId ? `&deck=${deckId}` : ''}`} className="btn btn-p">{f(t.study.practice, { n: cardTotal })}</Link>
              <p className="fn">{t.study.practiceNote}</p>
            </>
          )}
        </div>
      </div>
    )
  }

  const progress = Math.min(100, (index / queue.length) * 100)
  const skin = card?.skin ?? 'plain'
  return (
    <div className="page solo study-view">
      <div className="top">
        <button className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close} onClick={() => navigate(-1)}><Icon name="close" /></button>
        <div className="bar grow"><i style={{ width: `${progress}%` }} /></div>
        <span className="fn num">{Math.min(index + 1, queue.length)}/{queue.length}</span>
      </div>

      {card && (
        <button className="flash" onClick={() => setFlipped(true)} style={{ background: SKIN_BG[skin], backgroundSize: SKIN_SIZE[skin] }} aria-label={flipped ? card.back : t.study.show}>
          <Cami pose="cheer" className="cami" />
          {deck && <span className="st peach tag">{practice ? `${t.study.practiceTag} · ${deck}` : deck}</span>}
          {flipped ? (
            <span className="answer">{card.back}</span>
          ) : (
            <>
              <span className="word">{card.front}</span>
              <span className="fn hint">{t.study.flipHint}</span>
            </>
          )}
        </button>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {flipped ? (
          <div className="rate">
            {RATINGS.map((r) => (
              <button key={r} className={RATE_STYLE[r]} onClick={() => rate(r)}>
                {t.study.rate[r]}<small>{r + 1}</small>
              </button>
            ))}
          </div>
        ) : (
          <button className="btn btn-p" onClick={() => setFlipped(true)}>{t.study.show}</button>
        )}
        <button className="link" style={{ background: 'none', border: 0, alignSelf: 'center', height: 36 }} onClick={finish}>{t.study.end}</button>
      </div>
    </div>
  )
}

function useDeckName(deckId: string | undefined): string {
  const [name, setName] = useState('')
  useEffect(() => {
    if (!deckId) return
    db.decks.get(deckId).then((d) => setName(d?.name ?? ''))
  }, [deckId])
  return name
}
