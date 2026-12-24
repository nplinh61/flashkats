import type { Pose } from '../components/Cami'

export type MoodKey = 'late' | 'away' | 'goal' | 'streak' | 'due' | 'done'

export interface MoodInput {
  hour: number
  streak: number
  /** Whole days since the last review, or null when there was never one. */
  daysAway: number | null
  dueTotal: number
  doneToday: number
  dailyGoal: number
}

export interface Mood { pose: Pose; key: MoodKey }

export const AWAY_DAYS = 3
export const STREAK_HINT = 3

/** Pick Cami's pose and message from the learning context. The first matching rule wins. */
export function moodOf(m: MoodInput): Mood {
  const night = m.hour >= 22 || m.hour < 5
  if (night) return { pose: 'sleep', key: 'late' }
  if (m.dueTotal === 0) return { pose: 'sleep', key: 'done' }
  if (m.doneToday >= m.dailyGoal) return { pose: 'happy', key: 'goal' }
  if (m.daysAway !== null && m.daysAway >= AWAY_DAYS) return { pose: 'comfort', key: 'away' }
  if (m.streak >= STREAK_HINT && m.doneToday === 0) return { pose: 'happy', key: 'streak' }
  return { pose: 'main', key: 'due' }
}

/** Pose for the end of a session. A rough session gets comfort instead of cheering. */
export const resultPose = (pct: number, total: number): Pose => (total > 0 && pct < 50 ? 'comfort' : 'cheer')

export const STREAK_MILESTONES = [3, 7, 14, 30]
export const milestoneOf = (streak: number): number | null => (STREAK_MILESTONES.includes(streak) ? streak : null)
