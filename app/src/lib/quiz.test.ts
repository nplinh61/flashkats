import { describe, expect, it } from 'vitest'
import type { Card } from '../db/types'
import { canQuiz, pickChoices } from './quiz'

const mk = (id: string, back: string): Card => ({ id, back, front: id } as Card)
const pool = ['one', 'two', 'three', 'four', 'five'].map((b, i) => mk(String(i), b))

describe('quiz', () => {
  it('needs four different answers', () => {
    expect(canQuiz(pool)).toBe(true)
    expect(canQuiz(pool.slice(0, 3))).toBe(false)
  })
  it('returns four unique choices with the right answer', () => {
    const choices = pickChoices(pool[0], pool)
    expect(choices).toHaveLength(4)
    expect(new Set(choices).size).toBe(4)
    expect(choices).toContain('one')
  })
})
