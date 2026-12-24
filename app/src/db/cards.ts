import { db } from './db'
import type { Card, CardSkin } from './types'
import { newId } from '../lib/id'
import { sm2 } from '../srs/sm2'
import { markDeleted } from './tombstones'
import { deleteImages } from './images'

export interface CardInput {
  deckId: string
  front: string
  back: string
  tags?: string[]
  skin?: CardSkin
  kind?: 'basic' | 'cloze'
  frontImage?: string
  backImage?: string
}

export async function createCard(input: CardInput): Promise<Card> {
  const now = Date.now()
  const card: Card = {
    ...sm2.initial(now),
    id: newId(),
    deckId: input.deckId,
    front: input.front.trim(),
    back: input.back.trim(),
    tags: input.tags ?? [],
    skin: input.skin ?? 'plain',
    kind: input.kind ?? 'basic',
    frontImage: input.frontImage,
    backImage: input.backImage,
    introducedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  await db.cards.add(card)
  return card
}

export async function updateCard(id: string, patch: Partial<Pick<Card, 'front' | 'back' | 'tags' | 'skin' | 'deckId' | 'kind' | 'frontImage' | 'backImage'>>): Promise<void> {
  await db.cards.update(id, { ...patch, updatedAt: Date.now() })
}

export async function deleteCard(id: string): Promise<void> {
  await db.transaction('rw', db.cards, db.logs, db.tombstones, db.images, async () => {
    const card = await db.cards.get(id)
    await deleteImages([card?.frontImage, card?.backImage])
    await markDeleted('cards', [id])
    await db.logs.where('cardId').equals(id).delete()
    await db.cards.delete(id)
  })
}

export async function importCsv(deckId: string, csv: string): Promise<number> {
  const rows = parseCsv(csv).filter((r) => r.length >= 2 && r[0].trim() && r[1].trim())
  for (const [front, back] of rows) await createCard({ deckId, front, back })
  return rows.length
}

/** Small CSV reader: handles quotes, commas, semicolons, tabs and line breaks. */
export function parseCsv(text: string): string[][] {
  const first = text.split(/\r?\n/, 1)[0] ?? ''
  const sep = [',', ';', '\t'].map((s) => [s, first.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0]
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === sep) { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); cell = ''
      rows.push(row); row = []
    } else cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows
}
