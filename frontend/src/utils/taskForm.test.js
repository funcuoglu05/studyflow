import { describe, expect, it } from 'vitest'
import { needsPastDeadlineConfirm, toTaskFormValues, toTaskPayload, validateTask } from './taskForm'

const EMPTY = { title: '', moduleId: '', deadline: '', priority: 'medium', description: '' }
const valid = (overrides) => ({ ...EMPTY, title: 'Übungsblatt 2', moduleId: 'm1', deadline: '2026-12-19', ...overrides })

describe('validateTask', () => {
  it('verlangt Titel, Modul und Abgabefrist', () => {
    expect(validateTask(EMPTY)).toEqual({
      title: 'Bitte einen Titel eingeben.',
      moduleId: 'Bitte ein Modul wählen.',
      deadline: 'Bitte eine Abgabefrist wählen.',
    })
    expect(validateTask(valid())).toEqual({})
  })

  it.each([
    [{ title: '   ' }, 'title'],
    [{ title: 'x'.repeat(101) }, 'title'],
    [{ deadline: '19.12.2026' }, 'deadline'],
    [{ priority: 'urgent' }, 'priority'],
    [{ description: 'x'.repeat(2001) }, 'description'],
  ])('meldet %o als Fehler in "%s"', (overrides, field) => {
    expect(Object.keys(validateTask(valid(overrides)))).toEqual([field])
  })

  it('akzeptiert die Grenzwerte', () => {
    expect(validateTask(valid({ title: 'x'.repeat(100), description: 'x'.repeat(2000) }))).toEqual({})
  })
})

describe('toTaskFormValues / toTaskPayload', () => {
  it('füllt das Formular aus einer Aufgabe vor; ohne Modul bleibt die Auswahl leer', () => {
    const task = { title: 'A', moduleId: 'm1', module: { id: 'm1' }, deadline: '2026-12-19', priority: 'high', description: 'B' }
    expect(toTaskFormValues(task)).toEqual({ title: 'A', moduleId: 'm1', deadline: '2026-12-19', priority: 'high', description: 'B' })
    expect(toTaskFormValues({ ...task, module: null }).moduleId).toBe('')
    expect(toTaskFormValues()).toEqual(EMPTY)
  })

  it('kürzt Titel und Beschreibung', () => {
    expect(toTaskPayload(valid({ title: ' A ', description: ' https://olat.example ' }))).toEqual({
      title: 'A', moduleId: 'm1', deadline: '2026-12-19', priority: 'medium', description: 'https://olat.example',
    })
  })
})

describe('needsPastDeadlineConfirm', () => {
  const TODAY = '2026-12-15'

  it('fragt bei vergangener Frist nach, nicht bei heute oder später', () => {
    expect(needsPastDeadlineConfirm(valid({ deadline: '2026-12-14' }), undefined, TODAY)).toBe(true)
    expect(needsPastDeadlineConfirm(valid({ deadline: TODAY }), undefined, TODAY)).toBe(false)
    expect(needsPastDeadlineConfirm(valid({ deadline: '2026-12-16' }), undefined, TODAY)).toBe(false)
  })

  it('fragt nicht bei ungültigem Formular und nicht bei unveränderter Frist', () => {
    expect(needsPastDeadlineConfirm(valid({ title: '', deadline: '2026-12-01' }), undefined, TODAY)).toBe(false)
    expect(needsPastDeadlineConfirm(valid({ deadline: '2026-12-01' }), { deadline: '2026-12-01' }, TODAY)).toBe(false)
    expect(needsPastDeadlineConfirm(valid({ deadline: '2026-12-02' }), { deadline: '2026-12-01' }, TODAY)).toBe(true)
  })
})
