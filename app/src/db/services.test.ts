import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { createDeck } from './decks'
import { createCard, parseCsv } from './cards'
import { buildQueue, review } from './study'
import { masteryOf, reviewsPerDay, streakOf } from './stats'
import { DAY_MS } from '../srs/sm2'

beforeEach(async () => {
  await Promise.all([db.decks.clear(), db.cards.clear(), db.logs.clear()])
})

describe('study queue', () => {
  it('limits new cards per day and counts the ones already started', async () => {
    const deck = await createDeck({ name: 'Test' })
    for (let i = 0; i < 5; i++) await createCard({ deckId: deck.id, front: `f${i}`, back: `b${i}` })
    const first = await buildQueue({ deckId: deck.id, newPerDay: 3 })
    expect(first).toHaveLength(3)
    await review(first[0], 3)
    const second = await buildQueue({ deckId: deck.id, newPerDay: 3 })
    expect(second.filter((c) => c.introducedAt === null)).toHaveLength(2)
  })

  it('shows a reviewed card again only when it is due', async () => {
    const deck = await createDeck({ name: 'Test' })
    const card = await createCard({ deckId: deck.id, front: 'a', back: 'b' })
    const now = Date.now()
    await review(card, 3, now)
    expect(await buildQueue({ deckId: deck.id, newPerDay: 0, now })).toHaveLength(0)
    expect(await buildQueue({ deckId: deck.id, newPerDay: 0, now: now + 5 * DAY_MS })).toHaveLength(1)
  })
})

describe('stats', () => {
  it('counts a streak that includes today', async () => {
    const now = Date.now()
    const perDay = reviewsPerDay([0, 1, 2].map((n) => ({ id: String(n), cardId: 'c', deckId: 'd', at: now - n * DAY_MS, rating: 2 as const })))
    expect(streakOf(perDay, now)).toBe(3)
  })

  it('keeps the streak when today has no review yet', () => {
    const now = Date.now()
    const perDay = reviewsPerDay([1, 2].map((n) => ({ id: String(n), cardId: 'c', deckId: 'd', at: now - n * DAY_MS, rating: 2 as const })))
    expect(streakOf(perDay, now)).toBe(2)
  })

  it('computes mastery from long intervals', () => {
    const base = { interval: 0 } as never
    expect(masteryOf([])).toBe(0)
    expect(masteryOf([{ interval: 30 } as never, base])).toBe(50)
  })
})

describe('csv', () => {
  it('reads quotes and separators', () => {
    expect(parseCsv('a,"b, c"\n"x ""y""",z')).toEqual([['a', 'b, c'], ['x "y"', 'z']])
    expect(parseCsv('a;b\nc;d')).toEqual([['a', 'b'], ['c', 'd']])
  })
})

describe('deck glyph', () => {
  it('uses initials', async () => {
    const { defaultGlyph } = await import('./decks')
    expect(defaultGlyph('Tiếng Đức A2')).toBe('TĐ')
    expect(defaultGlyph('Hóa')).toBe('HÓ')
  })
})
