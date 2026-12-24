import { describe, expect, it } from 'vitest'
import { matchAnswer } from './answer'

describe('matchAnswer', () => {
  it('ignores case, spaces and ending punctuation', () => expect(matchAnswer('  Hello World. ', 'hello world')).toBe('exact'))
  it('accepts German ascii spelling', () => {
    expect(matchAnswer('Strasse', 'Straße')).toBe('exact')
    expect(matchAnswer('Mueller', 'Müller')).toBe('exact')
    expect(matchAnswer('schoen', 'schön')).toBe('exact')
  })
  it('ignores Vietnamese accents', () => expect(matchAnswer('ha noi', 'Hà Nội')).toBe('exact'))
  it('reports close for one typo', () => expect(matchAnswer('Bibliothex', 'Bibliothek')).toBe('close'))
  it('reports wrong otherwise', () => expect(matchAnswer('cat', 'dog')).toBe('wrong'))
  it('does not call short answers close', () => expect(matchAnswer('cut', 'cat')).toBe('wrong'))
})
