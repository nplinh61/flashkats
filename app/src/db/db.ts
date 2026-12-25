import Dexie, { type Table } from 'dexie'
import type { Card, Deck, ExamResult, Folder, ImageRow, ReviewLog, Tombstone } from './types'

class FlashkatsDb extends Dexie {
  folders!: Table<Folder, string>
  decks!: Table<Deck, string>
  cards!: Table<Card, string>
  logs!: Table<ReviewLog, string>
  tombstones!: Table<Tombstone, string>
  images!: Table<ImageRow, string>
  exams!: Table<ExamResult, string>

  constructor(name = 'flashkats') {
    super(name)
    this.version(1).stores({
      folders: 'id, updatedAt',
      decks: 'id, folderId, updatedAt',
      cards: 'id, deckId, due, updatedAt',
      logs: 'id, cardId, deckId, at',
    })
    this.version(2).stores({ tombstones: 'id' })
    this.version(3).stores({ images: 'id' })
    this.version(4).stores({ exams: 'id, deckId, at' })
  }
}

export const db = new FlashkatsDb()
