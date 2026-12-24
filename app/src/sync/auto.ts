import { db } from '../db/db'
import { getSettings, updateSettings } from '../lib/settings'
import { syncNow } from './sync'

/** Try to sync when the app opens. It fails silently if Google needs a popup. */
export async function autoSync(): Promise<void> {
  const id = getSettings().googleClientId.trim()
  if (!id || !getSettings().lastSync) return
  try {
    updateSettings({ lastSync: await syncNow(db, id, true) })
  } catch {
    // The user can press "Sync now" later.
  }
}
