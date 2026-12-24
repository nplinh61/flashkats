import { describe, expect, it } from 'vitest'
import { fitSize } from './image'

describe('fitSize', () => {
  it('keeps small images', () => expect(fitSize(300, 200)).toEqual({ width: 300, height: 200 }))
  it('shrinks the long side', () => expect(fitSize(4000, 2000)).toEqual({ width: 1024, height: 512 }))
  it('handles tall images', () => expect(fitSize(1000, 3000, 1000)).toEqual({ width: 333, height: 1000 }))
})
