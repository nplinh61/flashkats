import { describe, expect, it } from 'vitest'
import { DAY_MS, sm2 } from './sm2'

const NOW = 1_000_000_000_000

describe('sm2', () => {
  it('starts a new card as due now', () => {
    expect(sm2.initial(NOW).due).toBe(NOW)
  })

  it('good on a new card gives 1 day, then 3 days', () => {
    const first = sm2.next(sm2.initial(NOW), 2, NOW)
    expect(first.interval).toBe(1)
    const second = sm2.next(first, 2, NOW + DAY_MS)
    expect(second.interval).toBe(3)
  })

  it('easy on a new card gives 4 days', () => {
    expect(sm2.next(sm2.initial(NOW), 3, NOW).interval).toBe(4)
  })

  it('forgot resets progress and returns in 10 minutes', () => {
    const learned = sm2.next(sm2.next(sm2.initial(NOW), 2, NOW), 2, NOW)
    const lost = sm2.next(learned, 0, NOW)
    expect(lost.reps).toBe(0)
    expect(lost.lapses).toBe(1)
    expect(lost.due).toBe(NOW + 10 * 60_000)
    expect(lost.ease).toBeLessThan(learned.ease)
  })

  it('never lets ease fall below 1.3', () => {
    let state = sm2.initial(NOW)
    for (let i = 0; i < 20; i++) state = sm2.next(state, 0, NOW)
    expect(state.ease).toBe(1.3)
  })

  it('intervals grow with good answers', () => {
    let state = sm2.initial(NOW)
    const gaps: number[] = []
    for (let i = 0; i < 5; i++) {
      state = sm2.next(state, 2, NOW)
      gaps.push(state.interval)
    }
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b))
    expect(gaps[4]).toBeGreaterThan(gaps[2])
  })
})
