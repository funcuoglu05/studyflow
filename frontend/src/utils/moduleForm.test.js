import { describe, it, expect } from 'vitest'
import { toModuleFormValues, toModulePayload, validateModule } from './moduleForm'

const EMPTY = { name: '', code: '', credits: '', lecturer: '' }
const valid = (overrides) => ({ ...EMPTY, name: 'Analysis', ...overrides })

describe('validateModule', () => {
  it('verlangt nur den Namen', () => {
    expect(validateModule(EMPTY)).toEqual({ name: expect.any(String) })
    expect(validateModule(valid())).toEqual({})
  })

  it.each([
    [{ name: 'x'.repeat(81) }, 'name'],
    [{ code: 'x'.repeat(21) }, 'code'],
    [{ lecturer: 'x'.repeat(81) }, 'lecturer'],
    [{ credits: '31' }, 'credits'],
    [{ credits: '-1' }, 'credits'],
    [{ credits: '7,3' }, 'credits'],
    [{ credits: '7.3' }, 'credits'],
    [{ credits: '7,' }, 'credits'],
    [{ credits: '1,5,5' }, 'credits'],
    [{ credits: 'fünf' }, 'credits'],
  ])('meldet %o als Fehler in "%s"', (overrides, field) => {
    expect(Object.keys(validateModule(valid(overrides)))).toEqual([field])
  })

  it.each(['0', '0,5', '2,5', '7,5', '7.5', ' 7,5 ', '30'])('akzeptiert "%s" LP', (credits) => {
    expect(validateModule(valid({ credits }))).toEqual({})
  })

  it('nennt Bereich und Schrittweite in der Fehlermeldung', () => {
    expect(validateModule(valid({ credits: '31' })).credits).toBe(
      'Leistungspunkte müssen zwischen 0 und 30 liegen (in Schritten von 0,5).',
    )
  })

  it('akzeptiert die Grenzwerte', () => {
    const values = { name: 'x'.repeat(80), code: 'x'.repeat(20), credits: '30', lecturer: 'x'.repeat(80) }
    expect(validateModule(values)).toEqual({})
    expect(validateModule(valid({ credits: '0' }))).toEqual({})
  })
})

describe('toModulePayload / toModuleFormValues', () => {
  it('kürzt Texte und wandelt LP in eine Zahl oder null', () => {
    expect(toModulePayload({ name: ' A ', code: ' ', credits: ' 5 ', lecturer: '' })).toEqual({
      name: 'A', code: '', credits: 5, lecturer: '',
    })
    expect(toModulePayload(valid()).credits).toBeNull()
    expect(toModulePayload(valid({ credits: '7,5' })).credits).toBe(7.5)
    expect(toModulePayload(valid({ credits: '7.5' })).credits).toBe(7.5)
  })

  it('füllt das Formular aus einem Modul vor', () => {
    expect(toModuleFormValues({ name: 'A', credits: 0 })).toEqual({ ...EMPTY, name: 'A', credits: '0' })
    expect(toModuleFormValues()).toEqual(EMPTY)
    expect(toModuleFormValues({ name: 'A', credits: 7.5 }).credits).toBe('7,5')
  })
})
