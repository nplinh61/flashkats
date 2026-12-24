import type { Card } from '../db/types'

/** A card forgotten this many times is a "leech": it needs a better wording, not more repeats. */
export const LEECH_LAPSES = 4

export const isLeech = (card: Pick<Card, 'lapses'>): boolean => card.lapses >= LEECH_LAPSES
