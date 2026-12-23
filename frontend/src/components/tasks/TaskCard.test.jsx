// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import TaskList from './TaskList'

const TODAY = new Date('2026-12-16T10:00:00')
const task = (overrides) => ({
  id: 't1',
  title: 'Übungsblatt 2',
  description: 'Aufgaben 1–4 aus dem Skript',
  deadline: '2026-12-17',
  daysUntilDeadline: 1,
  status: 'in_progress',
  priority: 'high',
  urgency: 'critical',
  moduleId: 'm1',
  module: { id: 'm1', name: 'Analysis' },
  ...overrides,
})

function renderCards(tasks, handlers = {}) {
  vi.stubGlobal('matchMedia', (query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }))
  render(<TaskList tasks={tasks} onEdit={vi.fn()} onDelete={vi.fn()} onStatusChange={vi.fn()} {...handlers} />)
  return screen.getAllByRole('listitem')
}

describe('TaskCard (Smartphone)', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('zeigt Titel, Modulname und Frist in Kurzform, aber nicht die Beschreibung', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: TODAY })
    const [card] = renderCards([task()])

    expect(within(card).getByText('Übungsblatt 2')).toBeDefined()
    expect(within(card).getByText('Analysis')).toBeDefined()
    expect(within(card).getByText('17.12. · morgen')).toBeDefined()
    expect(within(card).queryByText(/Aufgaben 1–4/)).toBeNull()
  })

  it('nennt Screenreadern die volle Frist', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: TODAY })
    const [card] = renderCards([task()])

    expect(within(card).getByText('Frist Donnerstag, 17. Dezember, morgen')).toBeDefined()
    expect(within(card).getByText('17.12. · morgen').getAttribute('aria-hidden')).toBe('true')
  })

  it('färbt die Frist rot, wenn sie heute, morgen oder überfällig ist, sonst neutral', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: TODAY })
    const [soon, later] = renderCards([task(), task({ id: 't2', deadline: '2026-12-31', daysUntilDeadline: 15 })])

    expect(within(soon).getByText('17.12. · morgen').parentElement.className).toContain('bg-tone-red-bg')
    expect(within(later).getByText('31.12. · in 15 T.').parentElement.className).toContain('bg-badge-idle-bg')
  })

  it('öffnet über den Titel-Button "bearbeiten"; Stift und Mülleimer behalten ihre Funktion', () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    const [card] = renderCards([task()], { onEdit, onDelete })

    fireEvent.click(within(card).getByRole('button', { name: '„Übungsblatt 2“ bearbeiten' }))
    expect(onEdit).toHaveBeenCalledTimes(1)
    fireEvent.click(within(card).getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ bearbeiten' }))
    expect(onEdit).toHaveBeenCalledTimes(2)
    fireEvent.click(within(card).getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ löschen' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('öffnet beim Antippen des Status weiterhin das Status-Menü', () => {
    const onStatusChange = vi.fn()
    const [card] = renderCards([task()], { onStatusChange })

    fireEvent.click(within(card).getByRole('button', { name: /Status von „Übungsblatt 2“: In Progress/ }))
    fireEvent.click(within(card).getByRole('menuitemradio', { name: 'Done' }))

    expect(onStatusChange).toHaveBeenCalledWith(expect.objectContaining({ id: 't1' }), 'done')
  })

  it('zeigt die Dringlichkeit statt der Priorität als dritte Pill und keine Tabellenköpfe', () => {
    const [card] = renderCards([task()])

    expect(within(card).getByText('Kritisch').className).toContain('bg-tone-red-bg')
    expect(within(card).queryByText('Hoch')).toBeNull()
    expect(screen.queryByText('Dringlichkeit')).toBeNull()
  })

  it('zeigt bei erledigten Aufgaben einen neutralen Strich statt der Dringlichkeit', () => {
    const [card] = renderCards([task({ status: 'done', urgency: null })])

    expect(within(card).getByText('–').getAttribute('aria-hidden')).toBe('true')
    expect(within(card).getByText('Keine Dringlichkeit (erledigt)')).toBeDefined()
  })
})
