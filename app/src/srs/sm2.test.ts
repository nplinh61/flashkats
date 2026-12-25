import { describe, expect, it } from 'vitest'
import { DAY_MS, LEARN_STEPS, RELEARN_STEPS, isLearning, sm2 } from './sm2'
import type { SrsState } from './types'

const NOW = 1_000_000_000_000
const MIN = 60_000
const fresh = () => sm2.initial(NOW)
const run = (state: SrsState, ...ratings: (0 | 1 | 2 | 3)[]): SrsState => ratings.reduce((s, r) => sm2.next(s, r, NOW), state)

describe('sm2 learning steps', () => {
  it('starts a new card as due now and not learning', () => {
    expect(fresh().due).toBe(NOW)
    expect(isLearning(fresh())).toBe(false)
  })

  it('good on a new card waits 10 minutes, then graduates to 1 day', () => {
    const first = run(fresh(), 2)
    expect(first.step).toBe(1)
    expect(first.due).toBe(NOW + LEARN_STEPS[1] * MIN)
    expect(isLearning(first)).toBe(true)
    const done = run(first, 2)
    expect(isLearning(done)).toBe(false)
    expect(done.interval).toBe(1)
    expect(done.reps).toBe(1)
    expect(done.due).toBe(NOW + DAY_MS)
  })

  it('again goes back to the first step', () => {
    const state = run(fresh(), 2, 0)
    expect(state.step).toBe(0)
    expect(state.due).toBe(NOW + LEARN_STEPS[0] * MIN)
  })

  it('hard on the first step waits the average of the two steps, and stays on the step', () => {
    const state = run(fresh(), 1)
    expect(state.step).toBe(0)
    expect(state.due).toBe(NOW + ((LEARN_STEPS[0] + LEARN_STEPS[1]) / 2) * MIN)
  })

  it('easy skips the steps and gives 4 days', () => {
    const state = run(fresh(), 3)
    expect(isLearning(state)).toBe(false)
    expect(state.interval).toBe(4)
  })

  it('does not change ease while learning', () => {
    expect(run(fresh(), 0, 1, 2, 2).ease).toBe(2.5)
  })
})

describe('sm2 reviews', () => {
  const graduated = () => run(fresh(), 2, 2)

  it('intervals grow with good answers', () => {
    const gaps: number[] = []
    let state = graduated()
    for (let i = 0; i < 5; i++) {
      state = sm2.next(state, 2, NOW)
      gaps.push(state.interval)
    }
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b))
    expect(gaps[4]).toBeGreaterThan(gaps[1])
    expect(gaps[0]).toBe(3)
  })

  it('forgetting sends the card to relearning in 10 minutes and counts a lapse', () => {
    const learned = run(graduated(), 2)
    const lost = sm2.next(learned, 0, NOW)
    expect(lost.lapses).toBe(1)
    expect(lost.step).toBe(0)
    expect(lost.due).toBe(NOW + RELEARN_STEPS[0] * MIN)
    expect(lost.interval).toBe(1)
    expect(lost.ease).toBeLessThan(learned.ease)
  })

  it('good after relearning returns to day intervals without another lapse', () => {
    const back = sm2.next(sm2.next(run(graduated(), 2), 0, NOW), 2, NOW)
    expect(isLearning(back)).toBe(false)
    expect(back.lapses).toBe(1)
    expect(back.interval).toBe(1)
    expect(back.due).toBe(NOW + DAY_MS)
  })

  it('again while relearning does not add a lapse', () => {
    const state = run(graduated(), 0, 0, 0)
    expect(state.lapses).toBe(1)
  })

  it('never lets ease fall below 1.3', () => {
    let state = graduated()
    for (let i = 0; i < 20; i++) state = run(state, 0, 2, 2)
    expect(state.ease).toBe(1.3)
  })

  it('treats an old forgotten card (reps 0, no step) like a new card', () => {
    const old: SrsState = { due: NOW, interval: 0, ease: 2.1, reps: 0, lapses: 2 }
    expect(sm2.next(old, 2, NOW).step).toBe(1)
  })
})
