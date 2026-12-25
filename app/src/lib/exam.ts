import type { Card } from '../db/types'
import { matchAnswer } from './answer'
import { canQuiz, pickChoices, shuffle } from './quiz'

export const EXAM_COUNTS = [10, 20, 30] as const
export const EXAM_MINUTES = [5, 10, 20, 30] as const

export interface ExamQuestion {
  card: Card
  kind: 'quiz' | 'type'
  /** Only filled for quiz questions. */
  choices: string[]
}

/** Mix of multiple choice and typed questions. Typed only when there are too few different answers. */
export function buildExam(cards: Card[], count: number, rng: () => number = Math.random): ExamQuestion[] {
  const pool = cards.filter((c) => c.kind !== 'cloze')
  const quizOk = canQuiz(pool)
  return shuffle(pool, rng).slice(0, count).map((card) => {
    const kind = quizOk && rng() < 0.5 ? 'quiz' : 'type'
    return { card, kind, choices: kind === 'quiz' ? pickChoices(card, pool, rng) : [] }
  })
}

/** A typo in a typed answer still counts, like the other practice modes allow. */
export function isCorrect(q: ExamQuestion, answer: string | undefined): boolean {
  if (!answer || !answer.trim()) return false
  if (q.kind === 'quiz') return answer === q.card.back
  return matchAnswer(answer, q.card.back) !== 'wrong'
}

export interface ExamScore {
  correct: number
  total: number
  percent: number
  wrong: ExamQuestion[]
}

export function scoreExam(questions: ExamQuestion[], answers: Record<string, string>): ExamScore {
  const wrong = questions.filter((q) => !isCorrect(q, answers[q.card.id]))
  const correct = questions.length - wrong.length
  return { correct, total: questions.length, percent: questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100), wrong }
}
