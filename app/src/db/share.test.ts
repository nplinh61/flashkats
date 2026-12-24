import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { createDeck, deleteDeck } from './decks'
import { createCard, deleteCard } from './cards'
import { saveImage, pruneImages } from './images'
import { importDeck } from './share'
import { buildDeckExport } from '../lib/deckShare'

beforeEach(async () => {
  await Promise.all([db.decks.clear(), db.cards.clear(), db.images.clear(), db.logs.clear(), db.tombstones.clear()])
})

describe('images and sharing', () => {
  it('deletes pictures with the card and the deck', async () => {
    const deck = await createDeck({ name: 'A' })
    const a = await saveImage('data:image/jpeg;base64,AA')
    const b = await saveImage('data:image/jpeg;base64,BB')
    const c1 = await createCard({ deckId: deck.id, front: 'f', back: 'b', frontImage: a })
    await createCard({ deckId: deck.id, front: 'g', back: 'c', backImage: b })
    await deleteCard(c1.id)
    expect(await db.images.count()).toBe(1)
    await deleteDeck(deck.id)
    expect(await db.images.count()).toBe(0)
  })

  it('prunes pictures nobody uses', async () => {
    const deck = await createDeck({ name: 'A' })
    const used = await saveImage('data:image/jpeg;base64,AA')
    await saveImage('data:image/jpeg;base64,ZZ')
    await createCard({ deckId: deck.id, front: 'f', back: 'b', frontImage: used })
    await pruneImages()
    expect((await db.images.toArray()).map((i) => i.id)).toEqual([used])
  })

  it('imports a shared deck as new rows without progress', async () => {
    const deck = await createDeck({ name: 'Bio' })
    const img = await saveImage('data:image/jpeg;base64,AA')
    const card = await createCard({ deckId: deck.id, front: 'f', back: 'b', frontImage: img })
    const file = JSON.stringify(buildDeckExport(deck, [card], new Map([[img, 'data:image/jpeg;base64,AA']])))
    const copy = await importDeck(file)
    expect(copy.id).not.toBe(deck.id)
    const cards = await db.cards.where('deckId').equals(copy.id).toArray()
    expect(cards).toHaveLength(1)
    expect(cards[0].id).not.toBe(card.id)
    expect(cards[0].introducedAt).toBeNull()
    expect(cards[0].frontImage).toBeTruthy()
    expect(cards[0].frontImage).not.toBe(img)
  })
})
