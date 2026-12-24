import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import { daysAgo } from './stats'
import type { Card, Deck, Folder, ReviewLog } from './types'

export interface Overview {
  decks: Deck[]
  folders: Folder[]
  cards: Card[]
  logs: ReviewLog[]
}

const LOG_WINDOW_DAYS = 400

/** One live snapshot of everything the list screens need. Fine for a single user. */
export function useOverview(): Overview | undefined {
  return useLiveQuery(async () => {
    const [decks, folders, cards, logs] = await Promise.all([
      db.decks.toArray(),
      db.folders.toArray(),
      db.cards.toArray(),
      db.logs.where('at').aboveOrEqual(daysAgo(LOG_WINDOW_DAYS)).toArray(),
    ])
    return { decks, folders, cards, logs }
  }, [])
}
