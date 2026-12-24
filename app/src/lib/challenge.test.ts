import { beforeEach, describe, expect, it } from 'vitest'
import type { Card } from '../db/types'
import { canChallenge, challengeWon, doneToday, loadChallenge, pickChallenge, recordWin, CHALLENGE_SIZE } from './challenge'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
  })
})

const card = (id: string, lapses: number, extra: Partial<Card> = {}): Card => ({
  id, deckId: 'd', front: 'f', back: id, tags: [], skin: 'plain', introducedAt: 1, createdAt: 1, updatedAt: 1,
  due: 0, interval: 1, ease: 2.5, reps: 1, lapses, ...extra,
})

describe('challenge', () => {
  it('picks the hardest basic cards first', () => {
    const cards = [card('a', 0), card('b', 5), card('c', 3), card('x', 9, { kind: 'cloze' }), card('n', 9, { introducedAt: null })]
    expect(pickChallenge(cards).map((c) => c.id)).toEqual(['b', 'c', 'a'])
  })
  it('limits the size and needs four cards', () => {
    const many = Array.from({ length: 20 }, (_, i) => card(`c${i}`, i))
    expect(pickChallenge(many)).toHaveLength(CHALLENGE_SIZE)
    expect(canChallenge(many.slice(0, 3))).toBe(false)
    expect(canChallenge(many.slice(0, 4))).toBe(true)
  })
  it('allows two misses', () => {
    expect([0, 2, 3].map(challengeWon)).toEqual([true, true, false])
  })
  it('counts one win per day', () => {
    const now = new Date(2026, 5, 10, 9).getTime()
    expect(doneToday(loadChallenge(), now)).toBe(false)
    recordWin(now)
    recordWin(now + 1000)
    expect(loadChallenge().total).toBe(1)
    expect(doneToday(loadChallenge(), now)).toBe(true)
  })
})
