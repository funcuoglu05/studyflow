/**
 * Kompakte Ablage vieler Vektoren: je Zeile int8-Werte plus ein float32-Skalierungsfaktor.
 * Layout: [Int8 count×dim][Float32 count] (little-endian); dim muss durch 4 teilbar sein.
 */
const INT8_MAX = 127

export function encodeInt8Vectors(vectors, dim) {
  const values = new Int8Array(vectors.length * dim)
  const scales = new Float32Array(vectors.length)
  vectors.forEach((vector, row) => {
    const maxAbs = vector.reduce((max, value) => Math.max(max, Math.abs(value)), 0)
    const scale = maxAbs / INT8_MAX || 1
    scales[row] = scale
    for (let i = 0; i < dim; i++) values[row * dim + i] = Math.round(vector[i] / scale)
  })
  return Buffer.concat([Buffer.from(values.buffer), Buffer.from(scales.buffer)])
}

/**
 * Liest das Layout von encodeInt8Vectors; die Werte bleiben int8 im Speicher.
 * similarity(row, vector): Skalarprodukt, bei normalisierten Vektoren also die Kosinus-Ähnlichkeit.
 */
export function decodeInt8Vectors(buffer, count, dim) {
  const bytes = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength).slice()
  const values = new Int8Array(bytes.buffer, 0, count * dim)
  const scales = new Float32Array(bytes.buffer, count * dim, count)
  return {
    similarity(row, vector) {
      const offset = row * dim
      let dot = 0
      for (let i = 0; i < dim; i++) dot += values[offset + i] * vector[i]
      return dot * scales[row]
    },
  }
}
