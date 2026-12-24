import { describe, expect, it } from 'vitest'
import type { Card, Deck } from '../db/types'
import { buildDeckExport, parseDeckExport } from './deckShare'

const deck: Deck = { id: 'd', name: 'Bio', glyph: 'B', tint: 'sky', folderId: null, pinned: false, examDate: null, createdAt: 1, updatedAt: 1 }
const card = (p: Partial<Card>): Card => ({
  id: 'c', deckId: 'd', front: 'f', back: 'b', tags: ['t'], skin: 'plain', introducedAt: 5, createdAt: 1, updatedAt: 1,
  due: 9, interval: 30, ease: 2.5, reps: 4, lapses: 1, ...p,
})

describe('deck share', () => {
  it('exports content without progress and inlines pictures', () => {
    const file = buildDeckExport(deck, [card({ frontImage: 'i1' })], new Map([['i1', 'data:image/jpeg;base64,AAA']]))
    const text = JSON.stringify(file)
    expect(text).not.toContain('interval')
    expect(file.cards[0].frontImage).toBe('data:image/jpeg;base64,AAA')
  })
  it('round trips', () => {
    const file = buildDeckExport(deck, [card({}), card({ kind: 'cloze', front: 'a {{b}}', back: '' })], new Map())
    const back = parseDeckExport(JSON.stringify(file))
    expect(back.deck).toEqual({ name: 'Bio', glyph: 'B', tint: 'sky' })
    expect(back.cards).toHaveLength(2)
  })
  it('rejects other files and skips bad cards', () => {
    expect(() => parseDeckExport('{"format":"x"}')).toThrow()
    const ok = parseDeckExport(JSON.stringify({ format: 'flashkats-deck', version: 1, deck: { name: 'A', tint: 'nope' }, cards: [{ front: 'x' }, { front: 'q', back: 'a', frontImage: 'http://evil' }] }))
    expect(ok.cards).toHaveLength(1)
    expect(ok.cards[0].frontImage).toBeUndefined()
    expect(ok.deck.tint).toBe('mint')
  })
})
