import { describe, expect, it } from 'vitest'
import { clozeAnswers, clozeFilled, clozeParts, hasCloze } from './cloze'

describe('cloze', () => {
  const text = 'Hanoi is the capital of {{Vietnam}} and {{Asia}}.'
  it('detects blanks', () => {
    expect(hasCloze(text)).toBe(true)
    expect(hasCloze('plain')).toBe(false)
  })
  it('splits parts', () => {
    expect(clozeParts(text).map((p) => [p.blank, p.text])).toEqual([
      [false, 'Hanoi is the capital of '], [true, 'Vietnam'], [false, ' and '], [true, 'Asia'], [false, '.'],
    ])
  })
  it('fills and lists answers', () => {
    expect(clozeFilled(text)).toBe('Hanoi is the capital of Vietnam and Asia.')
    expect(clozeAnswers(text)).toEqual(['Vietnam', 'Asia'])
  })
})
