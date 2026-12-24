import type { Rating, Scheduler, SrsState } from './types'

export const DAY_MS = 86_400_000
const RELEARN_MS = 10 * 60_000
const MIN_EASE = 1.3
const START_EASE = 2.5


function firstInterval(rating: Rating): number {
  return rating === 3 ? 4 : 1
}

function grownInterval(state: SrsState, rating: Rating): number {
  if (state.reps === 1) return rating === 1 ? 2 : rating === 2 ? 3 : 6
  if (rating === 1) return Math.max(state.interval + 1, Math.round(state.interval * 1.2))
  if (rating === 2) return Math.max(state.interval + 1, Math.round(state.interval * state.ease))
  return Math.max(state.interval + 2, Math.round(state.interval * state.ease * 1.3))
}

const EASE_DELTA: Record<Rating, number> = { 0: -0.2, 1: -0.15, 2: 0, 3: 0.15 }

export const sm2: Scheduler = {
  initial(now) {
    return { due: now, interval: 0, ease: START_EASE, reps: 0, lapses: 0 }
  },

  next(state, rating, now) {
    const ease = Math.max(MIN_EASE, Math.round((state.ease + EASE_DELTA[rating]) * 100) / 100)

    if (rating === 0) {
      return { due: now + RELEARN_MS, interval: 0, ease, reps: 0, lapses: state.lapses + 1 }
    }
    const reps = state.reps + 1
    const interval = state.reps === 0 ? firstInterval(rating) : grownInterval({ ...state, reps }, rating)
    return { due: now + interval * DAY_MS, interval, ease, reps, lapses: state.lapses }
  },
}
