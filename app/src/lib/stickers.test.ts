import { describe, expect, it } from 'vitest'
import { STICKERS, unlockedStickers, type StickerFacts } from './stickers'

const none: StickerFacts = { bestStreak: 0, reviews: 0, known: 0, nightOwl: false, deckFinished: false, challenges: 0 }

describe('stickers', () => {
  it('has unique ids', () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length)
  })
  it('starts empty', () => {
    expect(unlockedStickers(none)).toEqual([])
  })
  it('unlocks by goal', () => {
    const ids = unlockedStickers({ ...none, bestStreak: 7, reviews: 100, nightOwl: true, challenges: 1 })
    expect(ids).toEqual(expect.arrayContaining(['first', 'streak3', 'streak7', 'cards100', 'owl', 'challenge1']))
    expect(ids).not.toContain('streak30')
  })
  it('caps progress at the goal', () => {
    const s = STICKERS.find((x) => x.id === 'streak7')!
    expect(s.progress!({ ...none, bestStreak: 20 })).toEqual([7, 7])
  })
})
