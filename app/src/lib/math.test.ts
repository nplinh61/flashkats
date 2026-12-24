import { describe, expect, it } from 'vitest'
import { hasMath, mathParts } from './math'

describe('mathParts', () => {
  it('finds inline formulas', () => {
    expect(mathParts('Area $\\pi r^2$ here')).toEqual([
      { math: false, text: 'Area ' }, { math: true, text: '\\pi r^2' }, { math: false, text: ' here' },
    ])
  })
  it('ignores a lone dollar sign', () => {
    expect(hasMath('It costs 5$')).toBe(false)
  })
})
