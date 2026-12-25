import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Cami } from '../components/Cami'
import { CardImage } from '../components/CardImage'
import { Icon } from '../components/Icon'
import { RichText } from '../components/RichText'
import { db } from '../db/db'
import { EXAM_COUNTS, EXAM_MINUTES, buildExam, scoreExam, type ExamQuestion } from '../lib/exam'
import { newId } from '../lib/id'
import { useT } from '../lib/useT'

const MIN_CARDS = 2
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Pick({ values, value, onPick }: { values: readonly number[]; value: number; onPick: (n: number) => void }) {
  return (
    <div className="seg" role="group">
      {values.map((n) => <button key={n} className={value === n ? 'on' : ''} onClick={() => onPick(n)}>{n}</button>)}
    </div>
  )
}

interface RunProps { questions: ExamQuestion[]; minutes: number; deckId: string; backTo: string; onRetry: () => void }

function Run({ questions, minutes, deckId, backTo, onRetry }: RunProps) {
  const { t, f } = useT()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [startedAt] = useState(Date.now)
  const [now, setNow] = useState(Date.now)
  const [finishedAt, setFinishedAt] = useState<number | null>(null)
  const limit = minutes * 60
  const left = Math.max(0, limit - Math.floor((now - startedAt) / 1000))
  const done = finishedAt !== null

  useEffect(() => {
    if (done) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [done])

  useEffect(() => {
    if (!done && left === 0) setFinishedAt(Date.now())
  }, [left, done])

  const score = useMemo(() => (done ? scoreExam(questions, answers) : null), [done, questions, answers])
  useEffect(() => {
    if (!score || finishedAt === null) return
    void db.exams.add({ id: newId(), deckId, at: finishedAt, total: score.total, correct: score.correct, seconds: Math.round((finishedAt - startedAt) / 1000) })
  }, [score, finishedAt, deckId, startedAt])

  if (score) {
    return (
      <div className="page solo">
        <div className="top"><Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
        <div className="stage"><div className="glow" /><Cami pose={score.percent >= 50 ? 'cheer' : 'comfort'} alt="Cami" /></div>
        <div style={{ textAlign: 'center' }}>
          <h1 className="t2" style={{ fontSize: 28 }}>{score.percent}%</h1>
          <p className="sub" style={{ marginTop: 6 }}>{f(t.more.exam.score, { ok: score.correct, total: score.total })}</p>
          {left === 0 && <p className="fn" style={{ marginTop: 4 }}>{t.more.exam.timeUp}</p>}
        </div>
        {score.wrong.length > 0 && (
          <section className="sec">
            <div className="sec-h"><h2>{t.more.exam.wrongTitle}</h2><span className="fn">{score.wrong.length}</span></div>
            <div className="list plain">
              {score.wrong.map((q) => (
                <div className="row" key={q.card.id} style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                  <span className="ttl"><RichText text={q.card.front} /></span>
                  <span className="meta">{t.more.exam.yours}: {answers[q.card.id]?.trim() || t.more.exam.blank}</span>
                  <span className="meta" style={{ color: 'var(--ink)' }}>{t.more.exam.correct}: <b><RichText text={q.card.back} /></b></span>
                </div>
              ))}
            </div>
          </section>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
          <button className="btn btn-p" onClick={onRetry}>{t.more.exam.again}</button>
          <Link to={backTo} className="btn btn-s">{t.modes.run.back}</Link>
        </div>
      </div>
    )
  }

  const q = questions[index]
  const value = answers[q.card.id] ?? ''
  const set = (v: string) => setAnswers((a) => ({ ...a, [q.card.id]: v }))
  const last = index === questions.length - 1
  const step = () => (last ? setFinishedAt(Date.now()) : setIndex((i) => i + 1))

  return (
    <div className="page solo study-view">
      <div className="top">
        <Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link>
        <div className="bar grow"><i style={{ width: `${(index / questions.length) * 100}%` }} /></div>
        <span className="fn num">{index + 1}/{questions.length}</span>
        <span className="pill pinkt num" aria-label={t.more.exam.timeLeft}>{clock(left)}</span>
      </div>

      <div className="qcard"><CardImage id={q.card.frontImage} /><span className="word"><RichText text={q.card.front} /></span></div>

      {q.kind === 'quiz' ? (
        <div className="choices">
          {q.choices.map((c) => (
            <button key={c} className={`choice ${value === c ? 'right' : ''}`} onClick={() => set(c)}><RichText text={c} /></button>
          ))}
        </div>
      ) : (
        <label className="field">
          <input key={index} autoFocus value={value} onChange={(e) => set(e.target.value)} placeholder={t.modes.run.typeHere} aria-label={t.modes.run.typeHere}
            autoCapitalize="off" autoCorrect="off" spellCheck={false} onKeyDown={(e) => { if (e.key === 'Enter') step() }} />
        </label>
      )}
      <button className="btn btn-p" style={{ marginTop: 'auto' }} onClick={step}>{last ? t.more.exam.finish : t.modes.run.next}</button>
    </div>
  )
}

export function Exam() {
  const { t, f } = useT()
  const { id = '' } = useParams()
  const backTo = `/deck/${id}`
  const deck = useLiveQuery(() => db.decks.get(id), [id])
  const cards = useLiveQuery(() => db.cards.where('deckId').equals(id).toArray(), [id])
  const [count, setCount] = useState<number>(20)
  const [minutes, setMinutes] = useState<number>(10)
  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null)
  if (!deck || !cards) return null

  const usable = cards.filter((c) => c.kind !== 'cloze')
  if (usable.length < MIN_CARDS) {
    return (
      <div className="page solo">
        <div className="top"><Link to={backTo} className="ibtn tip-l" data-tip={t.common.back} aria-label={t.common.back}><Icon name="back" /></Link></div>
        <div className="empty"><Cami pose="comfort" /><p className="sub">{t.more.exam.need}</p></div>
      </div>
    )
  }

  const start = () => setQuestions(buildExam(usable, count))
  if (questions) return <Run key={questions.map((x) => x.card.id).join()} questions={questions} minutes={minutes} deckId={id} backTo={backTo} onRetry={start} />

  return (
    <div className="page solo">
      <div className="top">
        <Link to={backTo} className="ibtn tip-l" data-tip={t.common.back} aria-label={t.common.back}><Icon name="back" /></Link>
        <h1 className="t2 grow" style={{ fontSize: 22 }}>{t.deck.modeExam}</h1>
      </div>
      <div className="stage"><div className="glow" /><Cami pose="happy" alt="Cami" /></div>
      <p className="sub" style={{ textAlign: 'center' }}>{f(t.more.exam.intro, { name: deck.name })}</p>
      <div className="list plain">
        <div className="row"><span className="grow ttl" style={{ fontWeight: 600 }}>{t.more.exam.count}</span><Pick values={EXAM_COUNTS} value={count} onPick={setCount} /></div>
        <div className="row"><span className="grow ttl" style={{ fontWeight: 600 }}>{t.more.exam.minutes}</span><Pick values={EXAM_MINUTES} value={minutes} onPick={setMinutes} /></div>
      </div>
      <button className="btn btn-p" style={{ marginTop: 'auto' }} onClick={start}>{t.more.exam.start}</button>
    </div>
  )
}
