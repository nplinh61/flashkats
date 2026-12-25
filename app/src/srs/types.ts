/** 0 = Forgot, 1 = Hard, 2 = Good, 3 = Easy */
export type Rating = 0 | 1 | 2 | 3

export interface SrsState {
  /** Next review time, in milliseconds since epoch */
  due: number
  /** Gap between reviews, in days */
  interval: number
  ease: number
  reps: number
  lapses: number
  /**
   * Position in the short steps of the same day, like Anki's learning and relearning.
   * Missing means the card is new or already on day-long intervals.
   */
  step?: number
}

/** A scheduler is replaceable: SM-2 today, FSRS later. */
export interface Scheduler {
  initial(now: number): SrsState
  next(state: SrsState, rating: Rating, now: number): SrsState
}
