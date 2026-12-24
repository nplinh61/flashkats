import { db } from './db'
import type { Card, ReviewLog } from './types'
import { DAY_MS } from '../srs/sm2'
import { dayKey, startOfDay } from '../lib/time'

/** A card counts as known once it is scheduled 21 days or more ahead. */
export const KNOWN_INTERVAL = 21

export const masteryOf = (cards: Card[]): number =>
  cards.length === 0 ? 0 : Math.round((cards.filter((c) => c.interval >= KNOWN_INTERVAL).length / cards.length) * 100)

export function reviewsPerDay(logs: ReviewLog[]): Map<number, number> {
  const map = new Map<number, number>()
  for (const l of logs) map.set(dayKey(l.at), (map.get(dayKey(l.at)) ?? 0) + 1)
  return map
}

/** Days in a row with at least one review. Today may still be empty. */
export function streakOf(perDay: Map<number, number>, now = Date.now()): number {
  let day = dayKey(now)
  if (!perDay.has(day)) day -= 1
  let streak = 0
  while (perDay.has(day)) { streak++; day-- }
  return streak
}

export function bestStreak(perDay: Map<number, number>): number {
  const days = [...perDay.keys()].sort((a, b) => a - b)
  let best = 0
  let run = 0
  days.forEach((d, i) => {
    run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1
    best = Math.max(best, run)
  })
  return best
}

export async function loadLogsSince(from: number): Promise<ReviewLog[]> {
  return db.logs.where('at').aboveOrEqual(startOfDay(from)).toArray()
}

export const daysAgo = (n: number, now = Date.now()): number => startOfDay(now) - n * DAY_MS
