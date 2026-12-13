import { describe, expect, it } from 'vitest'
import { decodeInt8Vectors, encodeInt8Vectors } from '../src/utils/int8Vectors.js'

describe('int8Vectors', () => {
  it('erhält das Skalarprodukt bis auf den Rundungsfehler', () => {
    const rows = [[0.6, -0.8, 0, 0], [0, 0, 0, 0], [0.1, 0.2, 0.3, 0.4]]
    const vectors = decodeInt8Vectors(encodeInt8Vectors(rows, 4), rows.length, 4)

    expect(vectors.similarity(0, [0.6, -0.8, 0, 0])).toBeCloseTo(1, 2)
    expect(vectors.similarity(1, [1, 1, 1, 1])).toBe(0)
    expect(vectors.similarity(2, [1, 1, 1, 1])).toBeCloseTo(1, 2)
  })
})
