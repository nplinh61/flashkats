import type { Card } from '../db/types'
import { dayKey } from './time'
import { isHard } from './insights'

export const CHALLENGE_SIZE = 10
export const CHALLENGE_MAX_MISSES = 2
const KEY = 'flashkats.challenge'

export interface ChallengeState { doneDay: number | null; total: number }

/**
 * Today's challenge: the hardest cards across all decks.
 * Basic cards only, because the quiz needs a question and an answer.
 */
export function pickChallenge(cards: Card[]): Card[] {
  const basic = cards.filter((c) => c.kind !== 'cloze' && c.introducedAt !== null)
  const score = (c: Card) => c.lapses * 2 + (3 - c.ease) + (isHard(c) ? 1 : 0)
  return [...basic].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id)).slice(0, CHALLENGE_SIZE)
}

/** At least four cards are needed to build quiz choices. */
export const canChallenge = (cards: Card[]): boolean => pickChallenge(cards).length >= 4

export const challengeWon = (misses: number): boolean => misses <= CHALLENGE_MAX_MISSES

export function loadChallenge(): ChallengeState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { doneDay: typeof raw.doneDay === 'number' ? raw.doneDay : null, total: Number(raw.total) || 0 }
  } catch {
    return { doneDay: null, total: 0 }
  }
}

export const doneToday = (state: ChallengeState, now = Date.now()): boolean => state.doneDay === dayKey(now)

/** Counts one win per day, even if the player wins twice. */
export function recordWin(now = Date.now()): ChallengeState {
  const state = loadChallenge()
  if (doneToday(state, now)) return state
  const next = { doneDay: dayKey(now), total: state.total + 1 }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}
