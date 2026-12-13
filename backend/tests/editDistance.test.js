import { describe, it, expect } from 'vitest'
import { fuzzyPrefixDistance } from '../src/utils/editDistance.js'

describe('fuzzyPrefixDistance', () => {
  it.each([
    ['physiology', 'physology', 1],
    ['biolog', 'biologie', 0],
    ['biolog', 'biolgie', 1],
    ['histor', 'hisotry', 1],
    ['chemi', 'cehmie', 1],
    ['chemi', 'cemhie', 2],
    ['informatik', 'informatk', 1],
  ])('%s in %s = %i', (term, text, expected) => {
    expect(fuzzyPrefixDistance(term, text)).toBe(expected)
  })

  it('verlangt denselben Anfangsbuchstaben', () => {
    expect(fuzzyPrefixDistance('zeichnen', 'rechnen')).toBe(Infinity)
    expect(fuzzyPrefixDistance('biolog', 'mikrobiolgie')).toBe(Infinity)
    expect(fuzzyPrefixDistance('abc', '')).toBe(Infinity)
  })
})
