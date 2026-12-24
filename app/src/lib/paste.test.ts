import { describe, expect, it } from 'vitest'
import { parsePasted } from './paste'

describe('parsePasted', () => {
  it('reads one card per line', () => {
    expect(parsePasted('a :: b\n\nno pair\nc::d :: e\n x :: ')).toEqual([
      { front: 'a', back: 'b' }, { front: 'c', back: 'd :: e' },
    ])
  })
})
