import type { Card } from '../db/types'
import { shuffle } from './quiz'

export const PAIRS = 6

export interface Tile { id: string; pair: string; text: string }

/** Two tiles for each of up to six cards, shuffled. A pair shares the card id. */
export function buildTiles(cards: Card[], rng: () => number = Math.random): Tile[] {
  return shuffle(shuffle(cards, rng).slice(0, PAIRS).flatMap((c) => [
    { id: `${c.id}:f`, pair: c.id, text: c.front },
    { id: `${c.id}:b`, pair: c.id, text: c.back },
  ]), rng)
}

const KEY = 'flashkats.match.best'

export function bestTime(deckId: string): number | null {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>)[deckId] ?? null } catch { return null }
}

/** Save the time when it beats the old one. Returns true for a new record. */
export function saveBest(deckId: string, ms: number): boolean {
  const old = bestTime(deckId)
  if (old !== null && old <= ms) return false
  const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>
  localStorage.setItem(KEY, JSON.stringify({ ...all, [deckId]: ms }))
  return true
}
