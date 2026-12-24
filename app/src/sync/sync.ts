import type Dexie from 'dexie'
import { downloadSync, getToken, uploadSync } from './drive'
import { emptySnapshot, mergeSnapshots, type Snapshot } from './merge'

const TABLES = ['folders', 'decks', 'cards', 'logs', 'tombstones'] as const

export async function readSnapshot(db: Dexie): Promise<Snapshot> {
  const snap = emptySnapshot()
  for (const name of TABLES) (snap as unknown as Record<string, unknown[]>)[name] = await db.table(name).toArray()
  return snap
}

/** Make the local tables equal to the snapshot. */
export async function writeSnapshot(db: Dexie, snap: Snapshot): Promise<void> {
  await db.transaction('rw', TABLES.map((n) => db.table(n)), async () => {
    for (const name of TABLES) {
      const table = db.table(name)
      const rows = snap[name] as { id: string }[]
      const keep = new Set(rows.map((r) => r.id))
      const stale = (await table.toCollection().primaryKeys()).filter((k) => !keep.has(k as string))
      await table.bulkDelete(stale)
      await table.bulkPut(rows)
    }
  })
}

function parseRemote(text: string | null): Snapshot {
  if (!text) return emptySnapshot()
  const data = JSON.parse(text)
  return { ...emptySnapshot(), ...data }
}

/** Download, merge, save locally, upload. Returns the sync time. */
export async function syncNow(db: Dexie, clientId: string, silent = false): Promise<number> {
  const token = await getToken(clientId, silent)
  const remote = await downloadSync(token)
  const merged = mergeSnapshots(await readSnapshot(db), parseRemote(remote.text))
  await writeSnapshot(db, merged)
  await uploadSync(token, remote.id, JSON.stringify(merged))
  return Date.now()
}
