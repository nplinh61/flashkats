import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { db } from './db'
import { createBackup, importBackup } from './backup'
import { createDeck } from './decks'
import { createCard } from './cards'

it('restores decks and cards from a backup', async () => {
  const deck = await createDeck({ name: 'Backup' })
  await createCard({ deckId: deck.id, front: 'a', back: 'b' })
  const json = await createBackup(db)
  await Promise.all([db.decks.clear(), db.cards.clear()])
  await importBackup(db, json)
  expect(await db.decks.count()).toBe(1)
  expect(await db.cards.count()).toBe(1)
})

it('rejects other files', async () => {
  await expect(importBackup(db, '{"hello":1}')).rejects.toThrow()
})
