import type { Card, Deck, Folder, ReviewLog, Tombstone } from '../db/types'

export interface Snapshot {
  folders: Folder[]
  decks: Deck[]
  cards: Card[]
  logs: ReviewLog[]
  tombstones: Tombstone[]
}

export const emptySnapshot = (): Snapshot => ({ folders: [], decks: [], cards: [], logs: [], tombstones: [] })

type Row = { id: string; updatedAt: number }

/** Keep the newest version of each row. */
function newest<T extends Row>(a: T[], b: T[]): T[] {
  const map = new Map<string, T>()
  for (const row of [...a, ...b]) {
    const old = map.get(row.id)
    if (!old || row.updatedAt > old.updatedAt) map.set(row.id, row)
  }
  return [...map.values()]
}

function mergeTombstones(a: Tombstone[], b: Tombstone[]): Tombstone[] {
  const map = new Map<string, Tombstone>()
  for (const t of [...a, ...b]) {
    const old = map.get(t.id)
    if (!old || t.deletedAt > old.deletedAt) map.set(t.id, t)
  }
  return [...map.values()]
}

/**
 * Last write wins per row. A row deleted after its last edit stays deleted.
 * Review logs never change, so they are joined by id.
 */
export function mergeSnapshots(a: Snapshot, b: Snapshot): Snapshot {
  const tombstones = mergeTombstones(a.tombstones, b.tombstones)
  const deletedAt = new Map(tombstones.map((t) => [t.id, t.deletedAt]))
  const alive = <T extends Row>(rows: T[]) => rows.filter((r) => (deletedAt.get(r.id) ?? -1) < r.updatedAt)

  const logs = new Map<string, ReviewLog>()
  for (const l of [...a.logs, ...b.logs]) logs.set(l.id, l)

  const cards = alive(newest(a.cards, b.cards))
  const deckIds = new Set(alive(newest(a.decks, b.decks)).map((d) => d.id))
  return {
    folders: alive(newest(a.folders, b.folders)),
    decks: alive(newest(a.decks, b.decks)),
    cards: cards.filter((c) => deckIds.has(c.deckId)),
    logs: [...logs.values()].filter((l) => deckIds.has(l.deckId)),
    tombstones,
  }
}
