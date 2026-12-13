import { describe, it, expect } from 'vitest'
import { formatModuleMeta, getModuleTone } from './moduleDisplay'

describe('getModuleTone', () => {
  it('wechselt bei aufeinanderfolgenden ObjectIds die Farbe', () => {
    expect(getModuleTone('66f1c2a0e4b0a1b2c3000001')).toBe('teal')
    expect(getModuleTone('66f1c2a0e4b0a1b2c3000002')).toBe('purple')
  })

  it('ist für dieselbe ID immer gleich und robust bei unbekanntem Format', () => {
    const id = '66f1c2a0e4b0a1b2c30000af'
    expect(getModuleTone(id)).toBe(getModuleTone(id))
    expect(getModuleTone('xyz')).toBe('purple')
  })
})

describe('formatModuleMeta', () => {
  it.each([
    [{ code: 'MAT-101', credits: 5 }, 'MAT-101 • 5 LP'],
    [{ code: 'MAT-101' }, 'MAT-101'],
    [{ credits: 0 }, '0 LP'],
    [{ credits: 7.5 }, '7,5 LP'],
    [{ credits: 5.0 }, '5 LP'],
    [{}, ''],
  ])('%o -> "%s"', (module, expected) => {
    expect(formatModuleMeta(module)).toBe(expected)
  })
})
