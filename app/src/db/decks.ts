import { db } from './db'
import type { Lang } from '../i18n'
import type { Deck, Folder, Tint } from './types'
import { newId } from '../lib/id'
import { markDeleted } from './tombstones'
import { deleteImages } from './images'

export interface NewDeck {
  name: string
  glyph?: string
  tint?: Tint
  folderId?: string | null
  examDate?: number | null
  speakFront?: Lang | null
  speakBack?: Lang | null
}

const TINTS: Tint[] = ['mint', 'lilac', 'sky', 'rose', 'butter', 'peach']

/** Initials of the first two words, or the first two letters of a single word. */
export function defaultGlyph(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const glyph = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '').slice(0, 2)
  return glyph.toUpperCase() || '?'
}

export async function createDeck(input: NewDeck): Promise<Deck> {
  const now = Date.now()
  const count = await db.decks.count()
  const deck: Deck = {
    id: newId(),
    name: input.name.trim(),
    glyph: input.glyph?.trim() || defaultGlyph(input.name),
    tint: input.tint ?? TINTS[count % TINTS.length],
    folderId: input.folderId ?? null,
    pinned: false,
    examDate: input.examDate ?? null,
    speakFront: input.speakFront ?? null,
    speakBack: input.speakBack ?? null,
    createdAt: now,
    updatedAt: now,
  }
  await db.decks.add(deck)
  return deck
}

export async function updateDeck(id: string, patch: Partial<Omit<Deck, 'id' | 'createdAt'>>): Promise<void> {
  await db.decks.update(id, { ...patch, updatedAt: Date.now() })
}

export async function deleteDeck(id: string): Promise<void> {
  await db.transaction('rw', [db.decks, db.cards, db.logs, db.tombstones, db.images, db.exams], async () => {
    await db.exams.where('deckId').equals(id).delete()
    const cards = await db.cards.where('deckId').equals(id).toArray()
    await deleteImages(cards.flatMap((c) => [c.frontImage, c.backImage]))
    const cardIds = await db.cards.where('deckId').equals(id).primaryKeys()
    await markDeleted('cards', cardIds)
    await markDeleted('decks', [id])
    await db.cards.where('deckId').equals(id).delete()
    await db.logs.where('deckId').equals(id).delete()
    await db.decks.delete(id)
  })
}

export async function createFolder(name: string): Promise<Folder> {
  const now = Date.now()
  const folder: Folder = { id: newId(), name: name.trim(), createdAt: now, updatedAt: now }
  await db.folders.add(folder)
  return folder
}
