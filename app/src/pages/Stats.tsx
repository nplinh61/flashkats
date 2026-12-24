import { useState } from 'react'
import { Cami } from '../components/Cami'
import { useOverview } from '../db/queries'
import { reviewsPerDay } from '../db/stats'
import { loadChallenge } from '../lib/challenge'
import { bestBand, difficultyByDeck, forecast, recallByBand } from '../lib/insights'
import { STICKERS, collectFacts } from '../lib/stickers'
import type { ReviewLog } from '../db/types'
import { DAY_MS } from '../srs/sm2'
import { dayKey, startOfDay } from '../lib/time'
import { localeOf } from '../lib/format'
import { useT } from '../lib/useT'

type Range = 'week' | 'month' | 'year'
const RANGES: Range[] = ['week', 'month', 'year']
const HEAT_WEEKS = 5

interface Bucket { label: string; value: number; tip: string }

/** Monday of the week that contains the given day */
function mondayOf(ms: number): number {
  const d = new Date(startOfDay(ms))
  return d.getTime() - ((d.getDay() + 6) % 7) * DAY_MS
}

function bucketsFor(range: Range, perDay: Map<number, number>, now: number, unit: string): { now: Bucket[]; before: number } {
  const count = (from: number, days: number) => {
    let sum = 0
    for (let i = 0; i < days; i++) sum += perDay.get(dayKey(from + i * DAY_MS)) ?? 0
    return sum
  }
  const today = startOfDay(now)
  if (range === 'year') {
    const thisWeek = mondayOf(now)
    const weeks = Array.from({ length: 12 }, (_, i) => thisWeek - (11 - i) * 7 * DAY_MS)
    return {
      now: weeks.map((w) => ({ label: String(new Date(w).getDate()), value: count(w, 7), tip: `${new Date(w).toLocaleDateString()}: ${count(w, 7)} ${unit}` })),
      before: count(weeks[0] - 12 * 7 * DAY_MS, 12 * 7),
    }
  }
  const days = range === 'week' ? 7 : 30
  const start = today - (days - 1) * DAY_MS
  return {
    now: Array.from({ length: days }, (_, i) => {
      const day = start + i * DAY_MS
      const value = count(day, 1)
      return { label: range === 'week' ? new Date(day).toLocaleDateString(undefined, { weekday: 'narrow' }) : i % 5 === 0 ? String(new Date(day).getDate()) : '', value, tip: `${new Date(day).toLocaleDateString()}: ${value} ${unit}` }
    }),
    before: count(start - days * DAY_MS, days),
  }
}

function Bars({ buckets }: { buckets: Bucket[] }) {
  const max = Math.max(1, ...buckets.map((b) => b.value))
  const maxIndex = buckets.findIndex((b) => b.value === max)
  const grid = { gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))`, gap: buckets.length > 12 ? 4 : 10 }
  return (
    <>
      <div className="cols" style={grid}>
        {buckets.map((b, i) => (
          <div className="col" key={i} title={b.tip}>
            {i === buckets.length - 1 || i === maxIndex ? <span className="num">{b.value}</span> : null}
            <i style={{ height: `${(b.value / max) * 100}%`, background: i === buckets.length - 1 ? 'var(--primary)' : 'var(--h1)' }} />
          </div>
        ))}
      </div>
      <div className="days fn" style={grid}>{buckets.map((b, i) => <span key={i}>{b.label}</span>)}</div>
    </>
  )
}

const shade = (n: number) => (n < 0 ? 'transparent' : n === 0 ? 'var(--h0)' : n < 12 ? 'var(--h1)' : n < 24 ? 'var(--h2)' : 'var(--h3)')

function Heatmap({ perDay, now }: { perDay: Map<number, number>; now: number }) {
  const { t, f, lang } = useT()
  const locale = localeOf(lang)
  const today = startOfDay(now)
  const start = mondayOf(now) - (HEAT_WEEKS - 1) * 7 * DAY_MS
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(start + i * DAY_MS).toLocaleDateString(locale, { weekday: 'short' }))

  return (
    <div className="heat" role="table">
      <span />
      {weekdays.map((w, i) => <span key={i} className="fn hd">{w}</span>)}
      {Array.from({ length: HEAT_WEEKS }, (_, w) => {
        const weekStart = start + w * 7 * DAY_MS
        return [
          <span key={'w' + w} className="fn wk">{new Date(weekStart).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</span>,
          ...Array.from({ length: 7 }, (_, i) => {
            const day = weekStart + i * DAY_MS
            const n = day > today ? -1 : perDay.get(dayKey(day)) ?? 0
            const label = new Date(day).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
            return (
              <i key={day} className={day === today ? 'today' : ''} style={{ background: shade(n) }}
                title={n >= 0 ? `${label}: ${f(t.stats.tipCards, { n })}` : label}>
                {new Date(day).getDate()}
              </i>
            )
          }),
        ]
      })}
    </div>
  )
}

export function Stats() {
  const { t, f } = useT()
  const data = useOverview()
  const [range, setRange] = useState<Range>('week')
  if (!data) return null

  const now = Date.now()
  const perDay = reviewsPerDay(data.logs)
  const { now: buckets, before } = bucketsFor(range, perDay, now, t.common.cards)
  const total = buckets.reduce((s, b) => s + b.value, 0)
  const change = before === 0 ? null : Math.round(((total - before) / before) * 100)

  const recent = data.logs.filter((l) => l.at >= now - 30 * DAY_MS)
  const recallRows = data.decks.map((d) => {
    const logs: ReviewLog[] = recent.filter((l) => l.deckId === d.id)
    return { deck: d, n: logs.length, rate: logs.length ? Math.round((logs.filter((l) => l.rating >= 2).length / logs.length) * 100) : 0 }
  }).filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, 4)

  const facts = collectFacts(data, loadChallenge().total)
  const owned = STICKERS.filter((s) => s.unlocked(facts)).length
  const due7 = forecast(data.cards, now, 7)
  const maxDue = Math.max(1, ...due7)
  const bands = recallByBand(data.logs.filter((l) => l.at >= now - 60 * DAY_MS))
  const best = bestBand(bands)
  const hardRows = difficultyByDeck(data.cards).filter((r) => r.hard > 0).slice(0, 4)
  const deckOf = new Map(data.decks.map((d) => [d.id, d]))

  return (
    <div className="page">
      <h1 className="lt">{t.stats.title}</h1>
      <div className="seg" role="tablist">
        {RANGES.map((r) => <button key={r} role="tab" aria-selected={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{t.stats.range[r]}</button>)}
      </div>

      <section className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div className="fn">{t.stats[range]}</div>
          <div className="kpi num">{total}</div>
          <div className="sub">{t.stats.reviewed}{change === null ? '' : ` · ${change === 0 ? t.stats.same : f(change > 0 ? t.stats.up : t.stats.down, { n: Math.abs(change) })}`}</div>
        </div>
        <Bars buckets={buckets} />
      </section>

      <section className="sec">
        <div className="sec-h"><h2>{t.stats.heat}</h2>
          <span className="scale fn">{t.stats.less}{['--h0', '--h1', '--h2', '--h3'].map((v) => <i key={v} style={{ background: `var(${v})` }} />)}{t.stats.more}</span>
        </div>
        <div className="card pad"><Heatmap perDay={perDay} now={now} /></div>
      </section>

      {recallRows.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{t.stats.recall}</h2></div>
          <div className="list">
            {recallRows.map(({ deck, rate }) => (
              <div className="row" key={deck.id}>
                <span className={`ico ${deck.tint}`}>{deck.glyph}</span>
                <span className="grow"><span className="ttl" style={{ display: 'block' }}>{deck.name}</span><div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${rate}%` }} /></div></span>
                <b className="num">{rate}%</b>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="sec">
        <div className="sec-h"><h2>{t.more.insights.forecast}</h2></div>
        <div className="card pad">
          <div className="forecast">
            {due7.map((n, i) => (
              <div className={`col${i === 0 ? ' today' : ''}`} key={i} title={f(t.stats.tipCards, { n })}>
                <span className="num fn">{n}</span>
                <i style={{ height: `${(n / maxDue) * 80}%` }} />
              </div>
            ))}
          </div>
          <div className="days fn" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
            {due7.map((_, i) => <span key={i}>{i === 0 ? t.more.insights.today : new Date(now + i * DAY_MS).toLocaleDateString(undefined, { weekday: 'short' })}</span>)}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><h2>{t.more.insights.bestTime}</h2></div>
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="sub">{best ? f(t.more.insights.bestIs, { band: t.more.insights.band[best] }) : t.more.insights.notEnough}</p>
          {bands.map((b) => (
            <div key={b.band} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="fn" style={{ width: 96 }}>{t.more.insights.band[b.band]}</span>
              <div className="bar grow"><i style={{ width: `${b.rate}%`, background: b.band === best ? 'var(--mint-fg)' : undefined }} /></div>
              <b className="num" style={{ width: 44, textAlign: 'right' }}>{b.total ? `${b.rate}%` : '–'}</b>
            </div>
          ))}
        </div>
      </section>

      {hardRows.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{t.more.insights.difficulty}</h2></div>
          <div className="list">
            {hardRows.map((r) => {
              const deck = deckOf.get(r.deckId)
              return deck ? (
                <div className="row" key={r.deckId}>
                  <span className={`ico ${deck.tint}`}>{deck.glyph}</span>
                  <span className="grow"><span className="ttl" style={{ display: 'block' }}>{deck.name}</span><div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${r.percent}%`, background: 'var(--rose-fg, var(--primary))' }} /></div></span>
                  <b className="num">{f(t.more.insights.hardShare, { n: r.percent })}</b>
                </div>
              ) : null
            })}
          </div>
          <p className="fn">{t.more.insights.hardNote}</p>
        </section>
      )}

      <section className="sec">
        <div className="sec-h"><h2>{t.more.sticker.title}</h2><span className="fn">{f(t.more.sticker.count, { n: owned, m: STICKERS.length })}</span></div>
        <div className="stickers">
          {STICKERS.map((s) => {
            const on = s.unlocked(facts)
            const [now_, goal] = s.progress ? s.progress(facts) : [0, 0]
            return (
              <div className={`card sticker${on ? '' : ' locked'}`} key={s.id} title={t.more.sticker.hint[s.id as keyof typeof t.more.sticker.hint]}>
                <Cami pose={s.pose} />
                <span className="emo" aria-hidden="true">{s.emoji}</span>
                <span className="fn" style={{ color: 'var(--ink)' }}>{t.more.sticker.name[s.id as keyof typeof t.more.sticker.name]}</span>
                <span className="fn">{on ? '' : s.progress ? `${now_}/${goal}` : t.more.sticker.locked}</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
