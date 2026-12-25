import type { Rating, Scheduler, SrsState } from './types'

export const DAY_MS = 86_400_000
const MIN_MS = 60_000
const MIN_EASE = 1.3
const START_EASE = 2.5

/** Waits between the first looks at a new card, in minutes. Like the Anki default. */
export const LEARN_STEPS = [1, 10]
/** Waits after a forgotten review card, in minutes. */
export const RELEARN_STEPS = [10]

const GRADUATE_GOOD = 1
const GRADUATE_EASY = 4

/** True while a card is still going through the short steps of the same day. */
export const isLearning = (card: Pick<SrsState, 'step'>): boolean => card.step !== undefined

function grownInterval(state: SrsState, rating: Rating): number {
  if (rating === 1) return Math.max(state.interval + 1, Math.round(state.interval * 1.2))
  if (rating === 2) return Math.max(state.interval + 1, Math.round(state.interval * state.ease))
  return Math.max(state.interval + 2, Math.round(state.interval * state.ease * 1.3))
}

const EASE_DELTA: Record<Rating, number> = { 0: -0.2, 1: -0.15, 2: 0, 3: 0.15 }
const withEase = (ease: number, rating: Rating): number => Math.max(MIN_EASE, Math.round((ease + EASE_DELTA[rating]) * 100) / 100)

/** Answering a card that is new, or in the short steps. Ease does not change here. */
function learnStep(state: SrsState, rating: Rating, now: number): SrsState {
  const relearning = state.reps > 0
  const steps = relearning ? RELEARN_STEPS : LEARN_STEPS
  const at = state.step ?? 0
  const wait = (step: number, minutes: number): SrsState => ({ ...state, step, due: now + minutes * MIN_MS })

  if (rating === 0) return wait(0, steps[0])
  if (rating === 1) return wait(at, at === 0 && steps.length > 1 ? (steps[0] + steps[1]) / 2 : steps[at])
  if (rating === 2 && at + 1 < steps.length) return wait(at + 1, steps[at + 1])

  const interval = relearning
    ? Math.max(GRADUATE_GOOD, state.interval) + (rating === 3 ? 1 : 0)
    : rating === 3 ? GRADUATE_EASY : GRADUATE_GOOD
  return { ...state, step: undefined, interval, reps: state.reps + 1, due: now + interval * DAY_MS }
}

export const sm2: Scheduler = {
  initial(now) {
    return { due: now, interval: 0, ease: START_EASE, reps: 0, lapses: 0 }
  },

  next(state, rating, now) {
    if (state.step !== undefined || state.reps === 0) return learnStep(state, rating, now)

    const ease = withEase(state.ease, rating)
    if (rating === 0) {
      return { ...state, step: 0, due: now + RELEARN_STEPS[0] * MIN_MS, interval: GRADUATE_GOOD, ease, lapses: state.lapses + 1 }
    }
    const interval = grownInterval(state, rating)
    return { ...state, step: undefined, due: now + interval * DAY_MS, interval, ease, reps: state.reps + 1 }
  },
}
