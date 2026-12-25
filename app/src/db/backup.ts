import type Dexie from 'dexie'

const TABLES = ['folders', 'decks', 'cards', 'logs', 'images', 'exams'] as const
const FORMAT = 'flashkats-backup'

export async function createBackup(db: Dexie): Promise<string> {
  const tables: Record<string, unknown[]> = {}
  for (const name of TABLES) tables[name] = await db.table(name).toArray()
  return JSON.stringify({ format: FORMAT, version: 1, exportedAt: Date.now(), tables })
}

export async function importBackup(db: Dexie, json: string): Promise<void> {
  const data = JSON.parse(json)
  if (data?.format !== FORMAT || typeof data.tables !== 'object') throw new Error('bad backup')
  await db.transaction('rw', TABLES.map((n) => db.table(n)), async () => {
    for (const name of TABLES) {
      const rows = data.tables[name]
      if (Array.isArray(rows)) await db.table(name).bulkPut(rows)
    }
  })
}

export async function exportBackup(db: Dexie): Promise<void> {
  const blob = new Blob([await createBackup(db)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `flashkats-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}
