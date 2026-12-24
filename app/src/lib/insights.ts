import type { Card, ReviewLog } from '../db/types'
import { KNOWN_INTERVAL } from '../db/stats'
import { DAY_MS } from '../srs/sm2'
import { startOfDay } from './time'

export type Band = 'morning' | 'afternoon' | 'evening' | 'night'
export const BANDS: Band[] = ['morning', 'afternoon', 'evening', 'night']

export const bandOf = (hour: number): Band =>
  hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : hour >= 18 && hour < 23 ? 'evening' : 'night'

/** Cards due on each of the next days. Overdue cards count for today. New cards are not scheduled yet. */
export function forecast(cards: Card[], now: number, days = 7): number[] {
  const today = startOfDay(now)
  const out = new Array<number>(days).fill(0)
  for (const c of cards) {
    if (c.introducedAt === null) continue
    const index = Math.max(0, Math.floor((startOfDay(c.due) - today) / DAY_MS))
    if (index < days) out[index]++
  }
  return out
}

export interface BandStat { band: Band; total: number; rate: number }

/** Share of good or easy answers in each part of the day. */
export function recallByBand(logs: ReviewLog[]): BandStat[] {
  return BANDS.map((band) => {
    const rows = logs.filter((l) => bandOf(new Date(l.at).getHours()) === band)
    const good = rows.filter((l) => l.rating >= 2).length
    return { band, total: rows.length, rate: rows.length ? Math.round((good / rows.length) * 100) : 0 }
  })
}

/** The best part of the day, but only when there is enough data to say so. */
export function bestBand(stats: BandStat[], minReviews = 20): Band | null {
  const usable = stats.filter((s) => s.total >= minReviews)
  if (usable.length < 2) return null
  return usable.reduce((a, b) => (b.rate > a.rate ? b : a)).band
}

export interface Difficulty { deckId: string; hard: number; total: number; percent: number }

/** A card is hard when it has lapsed a lot or its ease factor is low. */
export const isHard = (c: Card): boolean => c.lapses >= 2 || (c.reps > 0 && c.ease < 2.1)

export function difficultyByDeck(cards: Card[]): Difficulty[] {
  const map = new Map<string, Difficulty>()
  for (const c of cards) {
    const row = map.get(c.deckId) ?? { deckId: c.deckId, hard: 0, total: 0, percent: 0 }
    row.total++
    if (isHard(c)) row.hard++
    map.set(c.deckId, row)
  }
  return [...map.values()].map((r) => ({ ...r, percent: Math.round((r.hard / r.total) * 100) })).sort((a, b) => b.percent - a.percent)
}

export const knownCount = (cards: Card[]): number => cards.filter((c) => c.interval >= KNOWN_INTERVAL).length
