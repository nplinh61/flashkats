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

/** Short label for a wait, like "10m", "3h", "2d" or "4mo". */
export function formatGap(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60_000))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.round(ms / DAY_MS)
  return days < 30 ? `${days}d` : `${Math.round(days / 30)}mo`
}
