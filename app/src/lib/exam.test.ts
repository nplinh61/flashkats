import { describe, expect, it } from 'vitest'
import type { Card } from '../db/types'
import { buildExam, isCorrect, scoreExam } from './exam'

const card = (n: number, kind?: 'cloze'): Card => ({
  id: `c${n}`, deckId: 'd', front: `q${n}`, back: kind ? '' : `answer${n}`, kind, tags: [], skin: 'plain', introducedAt: null,
  createdAt: 0, updatedAt: 0, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0,
} as Card)

describe('exam', () => {
  const cards = [1, 2, 3, 4, 5, 6].map((n) => card(n))

  it('limits the count and skips cloze cards', () => {
    const qs = buildExam([...cards, card(9, 'cloze')], 4)
    expect(qs).toHaveLength(4)
    expect(qs.every((q) => q.card.kind !== 'cloze')).toBe(true)
  })

  it('gives choices only to quiz questions, and the answer is among them', () => {
    for (const q of buildExam(cards, 6)) {
      if (q.kind === 'quiz') expect(q.choices).toContain(q.card.back)
      else expect(q.choices).toEqual([])
    }
  })

  it('uses typed questions only when quiz is not possible', () => {
    expect(buildExam(cards.slice(0, 2), 2).every((q) => q.kind === 'type')).toBe(true)
  })

  it('grades both kinds', () => {
    const quiz = { card: cards[0], kind: 'quiz' as const, choices: [] }
    const type = { card: cards[1], kind: 'type' as const, choices: [] }
    expect(isCorrect(quiz, 'answer1')).toBe(true)
    expect(isCorrect(quiz, 'other')).toBe(false)
    expect(isCorrect(type, ' Answer2 ')).toBe(true)
    expect(isCorrect(type, 'nope')).toBe(false)
    expect(isCorrect(type, undefined)).toBe(false)
  })

  it('scores with unanswered questions counted wrong', () => {
    const qs = [0, 1, 2].map((i) => ({ card: cards[i], kind: 'type' as const, choices: [] }))
    const s = scoreExam(qs, { c1: 'answer1', c2: 'x' })
    expect(s).toMatchObject({ correct: 1, total: 3, percent: 33 })
    expect(s.wrong.map((q) => q.card.id)).toEqual(['c2', 'c3'])
  })
})
