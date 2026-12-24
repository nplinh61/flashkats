import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Cami } from '../components/Cami'
import { Icon } from '../components/Icon'
import { MATCH_MIN, MatchGame } from '../components/MatchGame'
import { RichText } from '../components/RichText'
import { CardImage } from '../components/CardImage'
import { db } from '../db/db'
import { canChallenge, challengeWon, pickChallenge, recordWin } from '../lib/challenge'
import { buildPracticeQueue } from '../db/study'
import type { Card } from '../db/types'
import { matchAnswer } from '../lib/answer'
import { canQuiz, pickChoices, shuffle } from '../lib/quiz'
import { useT } from '../lib/useT'

type Mode = 'type' | 'quiz' | 'match' | 'challenge'
type Outcome = 'right' | 'wrong' | 'close'

const ROUND = 15

function Notice({ text, backTo }: { text: string; backTo: string }) {
  const { t } = useT()
  return (
    <div className="page solo">
      <div className="top"><Link to={backTo} className="ibtn tip-l" data-tip={t.common.back} aria-label={t.common.back}><Icon name="back" /></Link></div>
      <div className="empty"><Cami pose="comfort" /><p className="sub">{text}</p></div>
    </div>
  )
}

interface RunProps { mode: 'type' | 'quiz'; cards: Card[]; backTo: string; challenge?: { pool: Card[] } }

function Run({ mode, cards, backTo, challenge }: RunProps) {
  const { t, f } = useT()
  const fresh = () => (challenge ? shuffle(cards) : shuffle(cards).slice(0, ROUND))
  const [queue, setQueue] = useState(fresh)
  const [total, setTotal] = useState(queue.length)
  const [index, setIndex] = useState(0)
  const [missed, setMissed] = useState<Set<string>>(new Set())
  const [input, setInput] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const card = queue[index]
  const choices = useMemo(() => (mode === 'quiz' && card ? pickChoices(card, challenge?.pool ?? cards) : []), [mode, card, cards, challenge])
  const won = !card && challenge ? challengeWon(missed.size) : false
  useEffect(() => {
    if (won) recordWin()
  }, [won])

  function settle(correct: boolean) {
    setOutcome(correct ? 'right' : 'wrong')
    if (correct) return
    setMissed((m) => new Set(m).add(card.id))
    setQueue((q) => [...q, card])
  }

  function next() {
    setIndex((i) => i + 1); setInput(''); setPicked(null); setOutcome(null)
  }

  function again() {
    const q = fresh()
    setQueue(q); setTotal(q.length); setMissed(new Set())
    setIndex(0); setInput(''); setPicked(null); setOutcome(null)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (outcome === 'right' || outcome === 'wrong') return next()
    if (outcome === 'close' || !input.trim()) return
    const m = matchAnswer(input, card.back)
    if (m === 'close') setOutcome('close')
    else settle(m === 'exact')
  }

  if (!card) {
    const ok = total - missed.size
    const verdict = challenge ? (won ? t.more.challenge.won : t.more.challenge.lost) : f(t.modes.run.score, { ok, total })
    return (
      <div className="page solo">
        <div className="top"><Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
        <div className="stage"><div className="glow" /><Cami pose={challenge ? (won ? 'cheer' : 'comfort') : ok * 2 < total ? 'comfort' : 'cheer'} alt="Cami" /></div>
        <div style={{ textAlign: 'center' }}>
          <h1 className="t2" style={{ fontSize: 28 }}>{t.study.resultTitle}</h1>
          <p className="sub" style={{ marginTop: 6 }}>{verdict}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
          <button className="btn btn-p" onClick={again}>{challenge ? t.more.challenge.retry : t.modes.run.again}</button>
          <Link to={backTo} className="btn btn-s">{challenge ? t.more.challenge.home : t.modes.run.back}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page solo study-view">
      <div className="top">
        <Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link>
        <div className="bar grow"><i style={{ width: `${Math.min(100, (index / queue.length) * 100)}%` }} /></div>
        <span className="fn num">{Math.min(index + 1, queue.length)}/{queue.length}</span>
      </div>

      <div className="qcard"><CardImage id={card.frontImage} /><span className="word"><RichText text={card.front} /></span></div>

      {mode === 'quiz' ? (
        <div className="choices">
          {choices.map((c) => {
            const state = picked === null ? '' : c === card.back ? 'right' : c === picked ? 'wrong' : ''
            return (
              <button key={c} className={`choice ${state}`} disabled={picked !== null}
                onClick={() => { setPicked(c); settle(c === card.back) }}><RichText text={c} /></button>
            )
          })}
          {picked !== null && <button className="btn btn-p" onClick={next}>{t.modes.run.next}</button>}
        </div>
      ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="field">
            <input key={index} autoFocus value={input} onChange={(e) => setInput(e.target.value)} readOnly={outcome !== null}
              placeholder={t.modes.run.typeHere} aria-label={t.modes.run.typeHere} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          </label>
          {outcome === 'right' && <p className="celebrate">{t.modes.run.right}</p>}
          {outcome === 'wrong' && <p className="st rose" style={{ height: 'auto', padding: '8px 12px' }}>{t.modes.run.wrong} <b><RichText text={card.back} /></b></p>}
          {outcome === 'close' && (
            <>
              <p className="st butter" style={{ height: 'auto', padding: '8px 12px' }}>{f(t.modes.run.close, { a: card.back })}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-s" style={{ flex: 1 }} onClick={() => settle(false)}>{t.modes.run.countWrong}</button>
                <button type="button" className="btn btn-p" style={{ flex: 1 }} onClick={() => settle(true)}>{t.modes.run.countRight}</button>
              </div>
            </>
          )}
          {outcome !== 'close' && <button className="btn btn-p" type="submit">{outcome ? t.modes.run.next : t.modes.run.check}</button>}
        </form>
      )}
    </div>
  )
}

function Challenge() {
  const { t } = useT()
  const [cards, setCards] = useState<Card[] | null>(null)
  useEffect(() => {
    void db.cards.toArray().then(setCards)
  }, [])
  const picked = useMemo(() => (cards ? pickChallenge(cards) : []), [cards])
  if (!cards) return null
  if (!canChallenge(cards)) return <Notice text={t.more.challenge.need} backTo="/" />
  const pool = cards.filter((c) => c.kind !== 'cloze')
  return (
    <Run mode="quiz" cards={picked} backTo="/" challenge={{ pool }} />
  )
}

export function Practice() {
  const { t } = useT()
  const [params] = useSearchParams()
  const mode = (params.get('mode') ?? 'type') as Mode
  const deckId = params.get('deck') ?? ''
  const backTo = deckId ? `/deck/${deckId}` : '/library'
  const [cards, setCards] = useState<Card[] | null>(null)

  useEffect(() => {
    if (mode === 'challenge') return
    // Cloze cards have blanks inside the question, so these modes skip them.
    buildPracticeQueue(deckId || undefined).then((all) => setCards(all.filter((c) => c.kind !== 'cloze')))
  }, [deckId, mode])

  if (mode === 'challenge') return <Challenge />
  if (!cards) return null
  if (cards.length === 0) return <Notice text={t.modes.run.noCards} backTo={backTo} />
  if (mode === 'match') {
    return cards.length < MATCH_MIN ? <Notice text={t.modes.run.needThree} backTo={backTo} /> : <MatchGame cards={cards} deckId={deckId} backTo={backTo} />
  }
  if (mode === 'quiz' && !canQuiz(cards)) return <Notice text={t.modes.run.needFour} backTo={backTo} />
  return <Run mode={mode === 'quiz' ? 'quiz' : 'type'} cards={cards} backTo={backTo} />
}
