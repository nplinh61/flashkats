import { db } from './db'
import type { Tombstone } from './types'

export async function markDeleted(table: Tombstone['table'], ids: string[]): Promise<void> {
  const deletedAt = Date.now()
  await db.tombstones.bulkPut(ids.map((id) => ({ id, table, deletedAt })))
}
