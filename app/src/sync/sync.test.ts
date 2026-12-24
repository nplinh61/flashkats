import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { db } from '../db/db'
import { readSnapshot, writeSnapshot } from './sync'
import { emptySnapshot } from './merge'

describe('snapshot io', () => {
  it('writeSnapshot removes rows that are not in the snapshot', async () => {
    await db.decks.bulkPut([
      { id: 'a', name: 'a', glyph: 'A', tint: 'mint', folderId: null, pinned: false, examDate: null, createdAt: 1, updatedAt: 1 },
      { id: 'b', name: 'b', glyph: 'B', tint: 'mint', folderId: null, pinned: false, examDate: null, createdAt: 1, updatedAt: 1 },
    ])
    const snap = await readSnapshot(db)
    await writeSnapshot(db, { ...emptySnapshot(), decks: snap.decks.filter((d) => d.id === 'a') })
    expect((await db.decks.toArray()).map((d) => d.id)).toEqual(['a'])
  })
})
