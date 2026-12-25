import { describe, expect, it } from 'vitest'
import { detectLang, resolveLang } from './langdetect'

describe('detectLang', () => {
  it('finds Vietnamese by its letters', () => {
    expect(detectLang('Xin chào, bạn khỏe không?')).toBe('vi')
    expect(detectLang('đường')).toBe('vi')
  })

  it('finds German by umlauts and common words', () => {
    expect(detectLang('Straße')).toBe('de')
    expect(detectLang('das Buch')).toBe('de')
    expect(detectLang('Ich habe keine Zeit')).toBe('de')
  })

  it('finds English by common words', () => {
    expect(detectLang('What is a monad?')).toBe('en')
    expect(detectLang('A function that takes or returns another function')).toBe('en')
  })

  it('returns null when there is no clear sign', () => {
    expect(detectLang('Haus')).toBeNull()
    expect(detectLang('')).toBeNull()
    expect(detectLang('42')).toBeNull()
  })

  it('reads the blanks of a cloze card as normal text', () => {
    expect(detectLang('The type of numbers is {{Nat}} and the type of text is {{String}}')).toBe('en')
  })
})

describe('resolveLang', () => {
  it('prefers the deck setting, then the text, then English', () => {
    expect(resolveLang('Hello, what is this?', 'de')).toBe('de')
    expect(resolveLang('Xin chào', null)).toBe('vi')
    expect(resolveLang('Haus')).toBe('en')
  })
})
