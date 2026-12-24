import { describe, expect, it } from 'vitest'
import { emptySnapshot, mergeSnapshots } from './merge'
import type { Card, Deck } from '../db/types'

const deck = (id: string, updatedAt: number, name = id): Deck => ({
  id, name, glyph: 'X', tint: 'mint', folderId: null, pinned: false, examDate: null, createdAt: 1, updatedAt,
})
const card = (id: string, deckId: string, updatedAt: number, front = id): Card => ({
  id, deckId, front, back: 'b', tags: [], skin: 'plain', introducedAt: null, createdAt: 1, updatedAt,
  due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0,
})

describe('mergeSnapshots', () => {
  it('joins rows from both sides', () => {
    const a = { ...emptySnapshot(), decks: [deck('d1', 1)], cards: [card('c1', 'd1', 1)] }
    const b = { ...emptySnapshot(), decks: [deck('d1', 1), deck('d2', 1)], cards: [card('c2', 'd2', 1)] }
    const m = mergeSnapshots(a, b)
    expect(m.decks.map((d) => d.id).sort()).toEqual(['d1', 'd2'])
    expect(m.cards).toHaveLength(2)
  })

  it('keeps the newest edit', () => {
    const a = { ...emptySnapshot(), decks: [deck('d1', 5, 'new')] }
    const b = { ...emptySnapshot(), decks: [deck('d1', 2, 'old')] }
    expect(mergeSnapshots(a, b).decks[0].name).toBe('new')
    expect(mergeSnapshots(b, a).decks[0].name).toBe('new')
  })

  it('applies a delete made after the last edit', () => {
    const a = { ...emptySnapshot(), decks: [deck('d1', 1)], cards: [card('c1', 'd1', 1)] }
    const b = { ...emptySnapshot(), tombstones: [{ id: 'c1', table: 'cards' as const, deletedAt: 9 }], decks: [deck('d1', 1)] }
    expect(mergeSnapshots(a, b).cards).toHaveLength(0)
  })

  it('keeps a row edited after it was deleted elsewhere', () => {
    const a = { ...emptySnapshot(), decks: [deck('d1', 1)], cards: [card('c1', 'd1', 20)] }
    const b = { ...emptySnapshot(), decks: [deck('d1', 1)], tombstones: [{ id: 'c1', table: 'cards' as const, deletedAt: 9 }] }
    expect(mergeSnapshots(a, b).cards).toHaveLength(1)
  })

  it('drops cards of a deleted deck', () => {
    const a = { ...emptySnapshot(), decks: [deck('d1', 1)], cards: [card('c1', 'd1', 1)] }
    const b = { ...emptySnapshot(), tombstones: [{ id: 'd1', table: 'decks' as const, deletedAt: 9 }] }
    const m = mergeSnapshots(a, b)
    expect(m.decks).toHaveLength(0)
    expect(m.cards).toHaveLength(0)
  })
})
