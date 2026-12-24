import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import { newId } from '../lib/id'

/** Saves a picture and returns its id. */
export async function saveImage(data: string): Promise<string> {
  const id = newId()
  await db.images.add({ id, data })
  return id
}

export async function deleteImages(ids: (string | undefined)[]): Promise<void> {
  const real = ids.filter((id): id is string => !!id)
  if (real.length) await db.images.bulkDelete(real)
}

export const useImage = (id: string | undefined): string | undefined =>
  useLiveQuery(async () => (id ? (await db.images.get(id))?.data : undefined), [id])

/** Removes pictures that no card uses any more, for example after a cancelled edit. */
export async function pruneImages(): Promise<void> {
  const used = new Set<string>()
  await db.cards.each((c) => {
    if (c.frontImage) used.add(c.frontImage)
    if (c.backImage) used.add(c.backImage)
  })
  const stale = (await db.images.toCollection().primaryKeys()).filter((id) => !used.has(id))
  await db.images.bulkDelete(stale)
}

export async function imageMap(ids: (string | undefined)[]): Promise<Map<string, string>> {
  const real = [...new Set(ids.filter((id): id is string => !!id))]
  const rows = await db.images.bulkGet(real)
  return new Map(rows.flatMap((r) => (r ? [[r.id, r.data] as const] : [])))
}
