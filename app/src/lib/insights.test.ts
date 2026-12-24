import { describe, expect, it } from 'vitest'
import type { Card, ReviewLog } from '../db/types'
import { DAY_MS } from '../srs/sm2'
import { bandOf, bestBand, difficultyByDeck, forecast, recallByBand } from './insights'

const NOW = new Date(2026, 5, 10, 12).getTime()
const card = (p: Partial<Card>): Card => ({
  id: 'c', deckId: 'd', front: 'f', back: 'b', tags: [], skin: 'plain', introducedAt: 1, createdAt: 1, updatedAt: 1,
  due: NOW, interval: 1, ease: 2.5, reps: 1, lapses: 0, ...p,
})
const log = (hour: number, rating: 0 | 1 | 2 | 3): ReviewLog => ({ id: String(Math.random()), cardId: 'c', deckId: 'd', at: new Date(2026, 5, 9, hour).getTime(), rating })

describe('forecast', () => {
  it('puts overdue cards on today and skips new cards', () => {
    const cards = [card({ due: NOW - 3 * DAY_MS }), card({ due: NOW + DAY_MS }), card({ due: NOW + 2 * DAY_MS }), card({ due: NOW, introducedAt: null }), card({ due: NOW + 30 * DAY_MS })]
    expect(forecast(cards, NOW, 7)).toEqual([1, 1, 1, 0, 0, 0, 0])
  })
})

describe('time of day', () => {
  it('maps hours to bands', () => {
    expect([6, 13, 20, 2].map(bandOf)).toEqual(['morning', 'afternoon', 'evening', 'night'])
  })
  it('computes the recall rate per band', () => {
    const logs = [log(8, 3), log(9, 0), log(21, 2)]
    const stats = recallByBand(logs)
    expect(stats.find((s) => s.band === 'morning')).toMatchObject({ total: 2, rate: 50 })
    expect(stats.find((s) => s.band === 'evening')).toMatchObject({ total: 1, rate: 100 })
  })
  it('names a best band only with enough data', () => {
    expect(bestBand(recallByBand([log(8, 3)]))).toBeNull()
    const logs = [...Array(20).fill(0).map(() => log(8, 3)), ...Array(20).fill(0).map(() => log(21, 0))]
    expect(bestBand(recallByBand(logs))).toBe('morning')
  })
})

describe('difficulty', () => {
  it('ranks decks by the share of hard cards', () => {
    const rows = difficultyByDeck([card({ deckId: 'a', lapses: 3 }), card({ deckId: 'a' }), card({ deckId: 'b' })])
    expect(rows.map((r) => [r.deckId, r.percent])).toEqual([['a', 50], ['b', 0]])
  })
})
