import { DAY_MS } from '../srs/sm2'

export function startOfDay(ms: number): number {
  const d = new Date(ms)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function endOfDay(ms: number): number {
  return startOfDay(ms) + DAY_MS - 1
}

export function dayKey(ms: number): number {
  return Math.round(startOfDay(ms) / DAY_MS)
}

export function daysUntil(target: number, now: number): number {
  return Math.ceil((startOfDay(target) - startOfDay(now)) / DAY_MS)
}
