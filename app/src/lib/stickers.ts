import type { Pose } from '../components/Cami'
import type { Card, ReviewLog } from '../db/types'
import { bestStreak, reviewsPerDay } from '../db/stats'
import { knownCount } from './insights'

export interface StickerFacts {
  bestStreak: number
  reviews: number
  known: number
  nightOwl: boolean
  deckFinished: boolean
  challenges: number
}

export interface Sticker {
  id: string
  pose: Pose
  emoji: string
  /** Number to show as progress, with its goal. Missing for yes or no stickers. */
  progress?: (f: StickerFacts) => [number, number]
  unlocked: (f: StickerFacts) => boolean
}

const count = (pick: (f: StickerFacts) => number, goal: number) => ({
  progress: (f: StickerFacts): [number, number] => [Math.min(pick(f), goal), goal],
  unlocked: (f: StickerFacts) => pick(f) >= goal,
})

/** Order here is the order in the collection. Nothing is ever taken away. */
export const STICKERS: Sticker[] = [
  { id: 'first', pose: 'happy', emoji: '🌱', ...count((f) => f.reviews, 1) },
  { id: 'streak3', pose: 'happy', emoji: '🔥', ...count((f) => f.bestStreak, 3) },
  { id: 'streak7', pose: 'cheer', emoji: '🌟', ...count((f) => f.bestStreak, 7) },
  { id: 'streak30', pose: 'cheer', emoji: '👑', ...count((f) => f.bestStreak, 30) },
  { id: 'cards100', pose: 'cheer', emoji: '💯', ...count((f) => f.reviews, 100) },
  { id: 'cards1000', pose: 'surprise', emoji: '🚀', ...count((f) => f.reviews, 1000) },
  { id: 'known50', pose: 'main', emoji: '🧠', ...count((f) => f.known, 50) },
  { id: 'known500', pose: 'cheer', emoji: '🎓', ...count((f) => f.known, 500) },
  { id: 'owl', pose: 'sleep', emoji: '🦉', unlocked: (f) => f.nightOwl },
  { id: 'deck', pose: 'comfort', emoji: '📚', unlocked: (f) => f.deckFinished },
  { id: 'challenge1', pose: 'surprise', emoji: '🎯', ...count((f) => f.challenges, 1) },
  { id: 'challenge7', pose: 'cheer', emoji: '🏆', ...count((f) => f.challenges, 7) },
]

export const unlockedStickers = (f: StickerFacts): string[] => STICKERS.filter((s) => s.unlocked(f)).map((s) => s.id)

export const FINISHED_DECK_MIN = 5

/** Collects what the sticker rules need from the stored data. */
export function collectFacts(
  data: { cards: Card[]; logs: ReviewLog[] },
  challenges: number,
): StickerFacts {
  const byDeck = new Map<string, Card[]>()
  for (const c of data.cards) byDeck.set(c.deckId, [...(byDeck.get(c.deckId) ?? []), c])
  return {
    bestStreak: bestStreak(reviewsPerDay(data.logs)),
    reviews: data.logs.length,
    known: knownCount(data.cards),
    nightOwl: data.logs.some((l) => new Date(l.at).getHours() < 5),
    deckFinished: [...byDeck.values()].some((cards) => cards.length >= FINISHED_DECK_MIN && knownCount(cards) === cards.length),
    challenges,
  }
}
