import type { Card } from '../db/types'

export const CHOICES = 4

export const shuffle = <T,>(items: T[], rng: () => number = Math.random): T[] => {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Enough cards with different answers are needed to build the choices. */
export const canQuiz = (cards: Card[]): boolean => new Set(cards.map((c) => c.back)).size >= CHOICES

/** The right answer plus wrong ones from the same deck. Similar length makes it harder. */
export function pickChoices(card: Card, pool: Card[], rng: () => number = Math.random): string[] {
  const others = [...new Set(pool.filter((c) => c.id !== card.id && c.back !== card.back).map((c) => c.back))]
  others.sort((a, b) => Math.abs(a.length - card.back.length) - Math.abs(b.length - card.back.length))
  const wrong = shuffle(others.slice(0, (CHOICES - 1) * 3), rng).slice(0, CHOICES - 1)
  return shuffle([card.back, ...wrong], rng)
}
