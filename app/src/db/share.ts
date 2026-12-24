import { db } from './db'
import { createDeck } from './decks'
import { createCard } from './cards'
import { imageMap, saveImage } from './images'
import { buildDeckExport, parseDeckExport } from '../lib/deckShare'
import type { Deck } from './types'

export async function exportDeck(deck: Deck): Promise<void> {
  const cards = await db.cards.where('deckId').equals(deck.id).toArray()
  const images = await imageMap(cards.flatMap((c) => [c.frontImage, c.backImage]))
  const blob = new Blob([JSON.stringify(buildDeckExport(deck, cards, images))], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${deck.name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() || 'deck'}.flashkats.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** Creates a new deck with new ids, so importing the same file twice never overwrites anything. */
export async function importDeck(json: string): Promise<Deck> {
  const shared = parseDeckExport(json)
  const deck = await createDeck(shared.deck)
  for (const c of shared.cards) {
    const created = await createCard({ deckId: deck.id, front: c.front, back: c.back, tags: c.tags, kind: c.kind })
    const frontImage = c.frontImage ? await saveImage(c.frontImage) : undefined
    const backImage = c.backImage ? await saveImage(c.backImage) : undefined
    if (frontImage || backImage) await db.cards.update(created.id, { frontImage, backImage })
  }
  return deck
}
