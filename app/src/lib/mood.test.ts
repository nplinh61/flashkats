import { describe, expect, it } from 'vitest'
import { milestoneOf, moodOf, resultPose, type MoodInput } from './mood'

const base: MoodInput = { hour: 10, streak: 0, daysAway: 0, dueTotal: 5, doneToday: 0, dailyGoal: 20 }

describe('moodOf', () => {
  it('sleeps late at night', () => expect(moodOf({ ...base, hour: 23 })).toEqual({ pose: 'sleep', key: 'late' }))
  it('sleeps when nothing is due', () => expect(moodOf({ ...base, dueTotal: 0 }).key).toBe('done'))
  it('is happy after the goal', () => expect(moodOf({ ...base, doneToday: 20 }).pose).toBe('happy'))
  it('comforts after days away', () => expect(moodOf({ ...base, daysAway: 5 })).toEqual({ pose: 'comfort', key: 'away' }))
  it('encourages a streak', () => expect(moodOf({ ...base, streak: 4 }).key).toBe('streak'))
  it('defaults to the due message', () => expect(moodOf(base).key).toBe('due'))
})

describe('result helpers', () => {
  it('comforts on a rough session', () => expect(resultPose(30, 10)).toBe('comfort'))
  it('cheers otherwise', () => expect(resultPose(80, 10)).toBe('cheer'))
  it('finds milestones', () => {
    expect(milestoneOf(7)).toBe(7)
    expect(milestoneOf(8)).toBeNull()
  })
})
