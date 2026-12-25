import { db } from './db'
import type { Card, ReviewLog } from './types'
import type { Rating } from '../srs/types'
import { isLearning, sm2 } from '../srs/sm2'
import { newId } from '../lib/id'
import { endOfDay, startOfDay } from '../lib/time'

export const isNew = (card: Card): boolean => card.introducedAt === null

export interface QueueOptions {
  deckId?: string
  newPerDay: number
  now?: number
}

/** How many new cards can still be introduced today, across all decks. */
export function newRoom(cards: Card[], newPerDay: number, now: number): number {
  const introducedToday = cards.filter((c) => c.introducedAt !== null && c.introducedAt >= startOfDay(now)).length
  return Math.max(0, newPerDay - introducedToday)
}

/** Counts shown for a deck, like the Anki deck list: new cards left today and cards due. */
export function deckCounts(deckCards: Card[], room: number, now: number): { fresh: number; learning: number; due: number } {
  const end = endOfDay(now)
  const waiting = deckCards.filter((c) => !isNew(c) && c.due <= end)
  const learning = waiting.filter(isLearning).length
  return {
    fresh: Math.min(room, deckCards.filter(isNew).length),
    learning,
    due: waiting.length - learning,
  }
}

/** Due cards first (oldest first), then new cards up to the daily limit. */
export async function buildQueue({ deckId, newPerDay, now = Date.now() }: QueueOptions): Promise<Card[]> {
  const cards = deckId ? await db.cards.where('deckId').equals(deckId).toArray() : await db.cards.toArray()
  const dueEnd = endOfDay(now)
  const due = cards.filter((c) => !isNew(c) && c.due <= dueEnd).sort((a, b) => a.due - b.due)
  const introducedToday = (await db.cards.where('updatedAt').aboveOrEqual(startOfDay(now)).toArray())
    .filter((c) => c.introducedAt !== null && c.introducedAt >= startOfDay(now)).length
  const room = Math.max(0, newPerDay - introducedToday)
  const fresh = cards.filter(isNew).sort((a, b) => a.createdAt - b.createdAt).slice(0, room)
  return [...due, ...fresh]
}

/** Every card in the scope in random order. Used for extra practice after the daily work is done. */
export async function buildPracticeQueue(deckId?: string): Promise<Card[]> {
  const cards = deckId ? await db.cards.where('deckId').equals(deckId).toArray() : await db.cards.toArray()
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

export async function dueCount(deckId?: string, now = Date.now()): Promise<number> {
  const cards = deckId ? await db.cards.where('deckId').equals(deckId).toArray() : await db.cards.toArray()
  const end = endOfDay(now)
  return cards.filter((c) => !isNew(c) && c.due <= end).length
}

export async function review(card: Card, rating: Rating, now = Date.now()): Promise<Card> {
  const next: Card = {
    ...card,
    ...sm2.next(card, rating, now),
    introducedAt: card.introducedAt ?? now,
    updatedAt: now,
  }
  const log: ReviewLog = { id: newId(), cardId: card.id, deckId: card.deckId, at: now, rating }
  await db.transaction('rw', db.cards, db.logs, async () => {
    await db.cards.put(next)
    await db.logs.add(log)
  })
  return next
}
