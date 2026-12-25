import { describe, expect, it } from 'vitest'
import type { Card } from './types'
import { deckCounts, newRoom } from './study'

const DAY = 86_400_000
const NOW = new Date(2026, 0, 5, 12).getTime()
const card = (over: Partial<Card>): Card => ({ id: 'x', deckId: 'd', front: 'a', back: 'b', tags: [], skin: 'plain', introducedAt: null, createdAt: 0, updatedAt: 0, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0, ...over } as Card)

describe('deck counts', () => {
  it('counts new cards up to the room left, and due cards apart', () => {
    const cards = [card({}), card({}), card({}), card({ introducedAt: NOW - 3 * DAY, due: NOW - DAY }), card({ introducedAt: NOW - 3 * DAY, due: NOW + 5 * DAY })]
    expect(deckCounts(cards, 2, NOW)).toEqual({ fresh: 2, learning: 0, due: 1 })
    expect(deckCounts(cards, 0, NOW)).toEqual({ fresh: 0, learning: 0, due: 1 })
  })

  it('counts cards in learning steps apart from reviews', () => {
    const cards = [card({ introducedAt: NOW - 1000, step: 0, due: NOW + 60_000 }), card({ introducedAt: NOW - 3 * DAY, reps: 2, due: NOW - DAY })]
    expect(deckCounts(cards, 0, NOW)).toEqual({ fresh: 0, learning: 1, due: 1 })
  })

  it('shrinks the room by cards introduced today', () => {
    const cards = [card({ introducedAt: NOW - 1000 }), card({ introducedAt: NOW - 2 * DAY })]
    expect(newRoom(cards, 5, NOW)).toBe(4)
    expect(newRoom(cards, 1, NOW)).toBe(0)
  })
})
