import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Cami } from '../components/Cami'
import { Confetti } from '../components/Confetti'
import { Icon } from '../components/Icon'
import { PomodoroChip } from '../components/Pomodoro'
import { ClozeText, RichText } from '../components/RichText'
import { CardImage } from '../components/CardImage'
import { clozeFilled, clozeMasked } from '../lib/cloze'
import { db } from '../db/db'
import { buildPracticeQueue, buildQueue, review } from '../db/study'
import { daysAgo, reviewsPerDay, streakOf } from '../db/stats'
import type { Card, Deck } from '../db/types'
import type { Rating } from '../srs/types'
import { SKIN_BG, SKIN_SIZE } from '../lib/skins'
import { getSettings, updateSettings, useSettings } from '../lib/settings'
import { isLeech } from '../lib/leech'
import { milestoneOf, resultPose } from '../lib/mood'
import { resolveLang } from '../lib/langdetect'
import { hasVoice, speak, stopSpeaking } from '../lib/speech'
import { dayKey, formatGap, startOfDay } from '../lib/time'
import { isLearning, sm2 } from '../srs/sm2'
import { useT } from '../lib/useT'

const RATE_STYLE: Record<Rating, string> = { 0: 'rose', 1: 'butter', 2: 'mint', 3: 'sky' }
const RATINGS: Rating[] = [0, 1, 2, 3]

/** Puts a card back into the session: a few cards later for a short wait, at the end for practice. */
function requeue(queue: Card[], index: number, card: Card, waitMs: number): Card[] {
  const remaining = queue.length - index - 1
  const gap = waitMs <= 0 ? remaining : Math.min(remaining, Math.max(2, Math.round(waitMs / 60_000)))
  const at = index + 1 + gap
  return [...queue.slice(0, at), card, ...queue.slice(at)]
}

interface Summary { total: number; ok: number; hard: Card[]; streak: number; goalReached: boolean; goal: number }

function Result({ summary, onAgain }: { summary: Summary; onAgain: () => void }) {
  const { t, f } = useT()
  const pct = summary.total === 0 ? 0 : Math.round((summary.ok / summary.total) * 100)
  const milestone = milestoneOf(summary.streak)
  return (
    <div className="page solo">
      <div className="top"><Link to="/" className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
      {summary.goalReached && <Confetti />}
      <div className="stage"><div className="glow" /><Cami pose={resultPose(pct, summary.total)} alt="Cami" /></div>
      <div style={{ textAlign: 'center' }}>
        <h1 className="t2" style={{ fontSize: 28 }}>{summary.goalReached ? t.extras.reward.title : t.study.resultTitle}</h1>
        <p className="sub" style={{ marginTop: 6 }}>{f(t.study.resultBody, { ok: summary.ok, total: summary.total })}</p>
        {summary.goalReached && <p className="celebrate" style={{ marginTop: 8 }}>{milestone ? f(t.extras.reward.milestone, { n: milestone }) : f(t.extras.reward.body, { n: summary.goal })}</p>}
        {!summary.goalReached && resultPose(pct, summary.total) === 'comfort' && <p className="sub" style={{ marginTop: 8 }}>{t.extras.rough}</p>}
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
  const settings = useSettings()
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
  const now = Date.now()
  const deckData = useDeck(card?.deckId)
  const deck = deckData?.name ?? ''
  const spoken = !card ? '' : card.kind === 'cloze' ? (flipped ? clozeFilled(card.front) : clozeMasked(card.front)) : flipped ? card.back : card.front
  const speakLang = card ? resolveLang(spoken, flipped ? deckData?.speakBack : deckData?.speakFront) : null
  const canSpeak = speakLang !== null && hasVoice(speakLang)
  const readCard = useCallback(() => {
    if (speakLang) speak(spoken, speakLang)
  }, [spoken, speakLang])

  useEffect(() => {
    if (settings.autoSpeak && canSpeak) readCard()
    return stopSpeaking
    // Read once per card side, not on every settings change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, flipped, deckData?.id])

  const finish = useCallback(async () => {
    const logs = await db.logs.where('at').aboveOrEqual(daysAgo(400)).toArray()
    const now = Date.now()
    const today = logs.filter((l) => l.at >= startOfDay(now)).length
    const { dailyGoal, celebrate, goalDay } = getSettings()
    // Extra practice writes no logs, so it never counts toward the goal.
    const goalReached = !practice && celebrate && today >= dailyGoal && goalDay !== dayKey(now)
    if (goalReached) updateSettings({ goalDay: dayKey(now) })
    setSummary({ ...stats, hard: [...hardRef.current.values()], streak: streakOf(reviewsPerDay(logs)), goalReached, goal: dailyGoal })
  }, [stats, practice])

  const rate = useCallback(async (rating: Rating) => {
    if (!card || !queue) return
    // Extra practice never changes the review schedule.
    const next = practice ? card : await review(card, rating)
    if (rating <= 1) hardRef.current.set(card.id, next)
    setStats((s) => ({ total: s.total + 1, ok: s.ok + (rating >= 2 ? 1 : 0) }))
    setFlipped(false)
    if (practice ? rating === 0 : isLearning(next)) setQueue(requeue(queue, index, next, practice ? 0 : next.due - Date.now()))
    setIndex((i) => i + 1)
  }, [card, queue, index, practice])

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
        <PomodoroChip />
        <span className="fn num">{Math.min(index + 1, queue.length)}/{queue.length}</span>
      </div>

      {card && (
        <div className="flash-wrap">
        <button className="flash" onClick={() => setFlipped(true)} style={{ background: SKIN_BG[skin], backgroundSize: SKIN_SIZE[skin] }} aria-label={flipped ? clozeFilled(card.kind === 'cloze' ? card.front : card.back) : t.study.show}>
          <Cami pose={isLeech(card) ? 'surprise' : 'cheer'} className="cami" />
          {deck && <span className="st peach tag">{practice ? `${t.study.practiceTag} · ${deck}` : deck}</span>}
          {card.kind === 'cloze' ? (
            <>
              <CardImage id={card.frontImage} />
              <span className={flipped ? 'answer' : 'word'}><ClozeText text={card.front} reveal={flipped} /></span>
              {!flipped && <span className="fn hint">{t.study.flipHint}</span>}
            </>
          ) : flipped ? (
            <>
              <CardImage id={card.backImage} />
              <span className="answer"><RichText text={card.back} /></span>
            </>
          ) : (
            <>
              <CardImage id={card.frontImage} />
              <span className="word"><RichText text={card.front} /></span>
              <span className="fn hint">{t.study.flipHint}</span>
            </>
          )}
        </button>
        {canSpeak && (
          <button className="ibtn speak" onClick={readCard} data-tip={t.extras.speech.read} aria-label={t.extras.speech.read}><Icon name="speaker" /></button>
        )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {flipped ? (
          <div className="rate">
            {RATINGS.map((r) => (
              <button key={r} className={RATE_STYLE[r]} onClick={() => rate(r)}>
                {t.study.rate[r]}<small>{practice ? r + 1 : formatGap(sm2.next(card!, r, now).due - now)}</small>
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

function useDeck(deckId: string | undefined): Deck | undefined {
  const [deck, setDeck] = useState<Deck>()
  useEffect(() => {
    if (!deckId) return
    db.decks.get(deckId).then(setDeck)
  }, [deckId])
  return deck
}
