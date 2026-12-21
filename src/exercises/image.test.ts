import { describe, expect, it } from 'vitest'
import { firstThatFits, fitSize } from './image'

describe('fitSize', () => {
  it('scales the longest side down to 640', () => {
    expect(fitSize(4032, 3024)).toEqual([640, 480])
    expect(fitSize(3024, 4032)).toEqual([480, 640])
  })

  it('never scales a small photo up', () => {
    expect(fitSize(300, 200)).toEqual([300, 200])
  })
})

describe('firstThatFits', () => {
  it('lowers the quality until the photo fits (SC-004)', () => {
    const tried: number[] = []
    const url = firstThatFits((q) => {
      tried.push(q)
      return 'x'.repeat(q > 0.65 ? 300 : 100)
    }, 200)
    expect(url).toHaveLength(100)
    expect(tried).toEqual([0.8, 0.7, 0.6])
  })

  it('gives up when even the lowest quality is too large', () => {
    expect(firstThatFits(() => 'x'.repeat(300), 200)).toBeNull()
  })
})
