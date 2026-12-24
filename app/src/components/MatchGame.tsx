import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cami } from './Cami'
import { Icon } from './Icon'
import { RichText } from './RichText'
import type { Card } from '../db/types'
import { bestTime, buildTiles, saveBest } from '../lib/pairs'
import { useT } from '../lib/useT'

const WRONG_MS = 600
export const MATCH_MIN = 3

const clock = (ms: number): string => `${(ms / 1000).toFixed(1)}s`

export function MatchGame({ cards, deckId, backTo }: { cards: Card[]; deckId: string; backTo: string }) {
  const { t } = useT()
  const [tiles, setTiles] = useState(() => buildTiles(cards))
  const [picked, setPicked] = useState<string | null>(null)
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [wrong, setWrong] = useState<string[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [record, setRecord] = useState(false)
  const startedAt = useRef<number | null>(null)
  const pairs = tiles.length / 2
  const finished = matched.size === pairs

  useEffect(() => {
    if (finished || startedAt.current === null) return
    const id = setInterval(() => setElapsed(Date.now() - startedAt.current!), 200)
    return () => clearInterval(id)
  }, [finished, picked])

  function tap(id: string, pair: string) {
    if (wrong.length > 0 || matched.has(pair) || id === picked) return
    startedAt.current ??= Date.now()
    if (picked === null) { setPicked(id); return }
    const first = tiles.find((x) => x.id === picked)!
    if (first.pair === pair) {
      const next = new Set(matched).add(pair)
      setMatched(next)
      setPicked(null)
      if (next.size === pairs) {
        const ms = Date.now() - startedAt.current
        setElapsed(ms)
        setRecord(saveBest(deckId, ms))
      }
    } else {
      setWrong([picked, id])
      setTimeout(() => { setWrong([]); setPicked(null) }, WRONG_MS)
    }
  }

  function again() {
    setTiles(buildTiles(cards)); setPicked(null); setMatched(new Set()); setWrong([]); setElapsed(0); setRecord(false)
    startedAt.current = null
  }

  if (finished) {
    return (
      <div className="page solo">
        <div className="top"><Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link></div>
        <div className="stage"><div className="glow" /><Cami pose="cheer" alt="Cami" /></div>
        <div style={{ textAlign: 'center' }}>
          <h1 className="t2" style={{ fontSize: 28 }}>{record ? t.modes.run.newBest : t.study.resultTitle}</h1>
          <p className="sub" style={{ marginTop: 6 }}>{t.modes.run.time}: {clock(elapsed)} · {t.modes.run.best}: {clock(bestTime(deckId) ?? elapsed)}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
          <button className="btn btn-p" onClick={again}>{t.modes.run.again}</button>
          <Link to={backTo} className="btn btn-s">{t.modes.run.back}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page solo">
      <div className="top">
        <Link to={backTo} className="ibtn tip-l" data-tip={t.common.close} aria-label={t.common.close}><Icon name="close" /></Link>
        <span className="hl grow" style={{ textAlign: 'center' }}>{t.deck.modeMatch}</span>
        <span className="fn num">{clock(elapsed)}</span>
      </div>
      <div className="tiles">
        {tiles.map((x) => (
          <button key={x.id} className={`tile ${matched.has(x.pair) ? 'gone' : ''} ${picked === x.id ? 'on' : ''} ${wrong.includes(x.id) ? 'bad' : ''}`}
            onClick={() => tap(x.id, x.pair)} disabled={matched.has(x.pair)}>
            <RichText text={x.text} />
          </button>
        ))}
      </div>
      <p className="fn" style={{ textAlign: 'center' }}>{t.modes.run.note}</p>
    </div>
  )
}
