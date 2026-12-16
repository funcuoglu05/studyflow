// @vitest-environment jsdom
import { useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DatePicker from './DatePicker'

// Dienstag, 15.12.2026, mittags (lokale Zeit)
const NOW = new Date(2026, 11, 15, 12, 0)

function Harness({ initialValue = '', onOuterKeyDown }) {
  const [value, setValue] = useState(initialValue)
  return (
    <div onKeyDown={onOuterKeyDown}>
      <DatePicker name="deadline" label="Abgabefrist" required value={value} onChange={(event) => setValue(event.target.value)} />
      <output data-testid="value">{value}</output>
      <button type="button">Außerhalb</button>
    </div>
  )
}

const input = () => screen.getByLabelText(/Abgabefrist/)
const calendar = () => screen.queryByRole('dialog', { name: 'Datum wählen' })
const value = () => screen.getByTestId('value').textContent
const day = (label) => within(calendar()).getByRole('button', { name: label })
const heading = () => within(calendar()).getByRole('button', { expanded: false, name: /Monat und Jahr wählen/ })

describe('DatePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('zeigt den Platzhalter tt.mm.jjjj und öffnet bei Klick ins Feld den Kalender', () => {
    render(<Harness />)

    expect(input().getAttribute('placeholder')).toBe('tt.mm.jjjj')
    expect(calendar()).toBeNull()
    fireEvent.click(input())

    expect(calendar()).not.toBeNull()
    expect(input().getAttribute('aria-expanded')).toBe('true')
    expect(heading().textContent).toContain('Dezember 2026')
    const weekdays = within(calendar()).getAllByRole('columnheader').map((header) => header.textContent)
    expect(weekdays).toEqual(['MMontag', 'DDienstag', 'MMittwoch', 'DDonnerstag', 'FFreitag', 'SSamstag', 'SSonntag'])
    expect(within(calendar()).getAllByRole('gridcell')).toHaveLength(42)
    expect(day('Montag, 30. November 2026')).toBeDefined()
    expect(day('Dienstag, 15. Dezember 2026').getAttribute('aria-current')).toBe('date')
  })

  it('öffnet auch über das Kalender-Icon', () => {
    render(<Harness />)

    fireEvent.click(screen.getByRole('button', { name: 'Kalender öffnen' }))

    expect(calendar()).not.toBeNull()
    expect(document.activeElement).toBe(day('Dienstag, 15. Dezember 2026'))
  })

  it('übernimmt einen gewählten Tag als YYYY-MM-DD, zeigt tt.mm.jjjj und schließt', () => {
    render(<Harness />)
    fireEvent.click(input())

    fireEvent.click(day('Samstag, 19. Dezember 2026'))

    expect(value()).toBe('2026-12-19')
    expect(input().value).toBe('19.12.2026')
    expect(calendar()).toBeNull()
    expect(document.activeElement).toBe(input())
  })

  it('markiert das gewählte Datum und öffnet in dessen Monat', () => {
    render(<Harness initialValue="2027-03-10" />)
    fireEvent.click(input())

    expect(heading().textContent).toContain('März 2027')
    expect(day('Mittwoch, 10. März 2027').closest('td').getAttribute('aria-selected')).toBe('true')
  })

  it('wechselt mit ↑ und ↓ den Monat', () => {
    render(<Harness />)
    fireEvent.click(input())

    fireEvent.click(screen.getByRole('button', { name: 'Vorheriger Monat' }))
    expect(heading().textContent).toContain('November 2026')

    fireEvent.click(screen.getByRole('button', { name: 'Nächster Monat' }))
    fireEvent.click(screen.getByRole('button', { name: 'Nächster Monat' }))
    expect(heading().textContent).toContain('Januar 2027')
    expect(day('Freitag, 1. Januar 2027')).toBeDefined()
  })

  it('wählt über ▾ Monat und Jahr', () => {
    render(<Harness />)
    fireEvent.click(input())

    fireEvent.click(heading())
    const monthView = within(calendar())
    expect(monthView.getByRole('button', { expanded: true, name: /2026/ })).toBeDefined()
    fireEvent.click(monthView.getByRole('button', { name: 'Nächstes Jahr' }))
    fireEvent.click(monthView.getByRole('button', { name: 'Februar 2027' }))

    expect(heading().textContent).toContain('Februar 2027')
    expect(document.activeElement).toBe(day('Montag, 15. Februar 2027'))
  })

  it('"Heute" wählt das heutige Datum, "Löschen" leert das Feld', () => {
    render(<Harness initialValue="2027-03-10" />)

    fireEvent.click(input())
    fireEvent.click(screen.getByRole('button', { name: 'Heute' }))
    expect(value()).toBe('2026-12-15')
    expect(calendar()).toBeNull()

    fireEvent.click(input())
    fireEvent.click(screen.getByRole('button', { name: 'Löschen' }))
    expect(value()).toBe('')
    expect(input().value).toBe('')
    expect(calendar()).toBeNull()
  })

  it('schließt mit Escape, ohne einen umgebenden Dialog zu schließen', () => {
    const onOuterKeyDown = vi.fn()
    render(<Harness onOuterKeyDown={onOuterKeyDown} />)

    fireEvent.click(input())
    fireEvent.keyDown(day('Dienstag, 15. Dezember 2026'), { key: 'Escape' })
    expect(calendar()).toBeNull()
    expect(document.activeElement).toBe(input())

    fireEvent.click(input())
    fireEvent.keyDown(input(), { key: 'Escape' })
    expect(calendar()).toBeNull()
    expect(onOuterKeyDown).not.toHaveBeenCalled()
  })

  it('schließt bei Klick daneben', () => {
    render(<Harness />)
    fireEvent.click(input())

    fireEvent.pointerDown(day('Dienstag, 15. Dezember 2026'))
    expect(calendar()).not.toBeNull()

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Außerhalb' }))
    expect(calendar()).toBeNull()
  })

  it('ist mit der Tastatur bedienbar (Pfeiltasten, Bild auf/ab, Pos1/Ende)', () => {
    render(<Harness />)

    fireEvent.keyDown(input(), { key: 'ArrowDown' })
    const focused = () => document.activeElement.getAttribute('aria-label')
    expect(focused()).toBe('Dienstag, 15. Dezember 2026')

    const press = (key) => fireEvent.keyDown(document.activeElement, { key })
    press('ArrowRight')
    expect(focused()).toBe('Mittwoch, 16. Dezember 2026')
    press('ArrowDown')
    expect(focused()).toBe('Mittwoch, 23. Dezember 2026')
    press('ArrowLeft')
    press('ArrowUp')
    expect(focused()).toBe('Dienstag, 15. Dezember 2026')
    press('Home')
    expect(focused()).toBe('Montag, 14. Dezember 2026')
    press('End')
    expect(focused()).toBe('Sonntag, 20. Dezember 2026')
    press('PageDown')
    expect(focused()).toBe('Mittwoch, 20. Januar 2027')
    expect(heading().textContent).toContain('Januar 2027')
    press('PageUp')
    expect(focused()).toBe('Sonntag, 20. Dezember 2026')

    // Nur das aktive Datum liegt in der Tab-Reihenfolge
    expect(within(calendar()).getAllByRole('gridcell').filter((cell) => cell.firstChild.tabIndex === 0)).toHaveLength(1)

    // Enter löst bei Buttons einen Klick aus (jsdom simuliert das nicht selbst)
    fireEvent.click(document.activeElement)
    expect(value()).toBe('2026-12-20')
  })

  it('übernimmt ein getipptes Datum; Unvollständiges bleibt als Text (wird als ungültig gemeldet)', () => {
    render(<Harness />)
    const type = (text) => fireEvent.change(input(), { target: { value: text } })

    type('19.12')
    expect(value()).toBe('19.12')
    expect(input().value).toBe('19.12')

    type('19.12.2026')
    expect(value()).toBe('2026-12-19')

    type('31.02.2026')
    expect(value()).toBe('31.02.2026')

    type('')
    expect(value()).toBe('')
  })

  it('springt beim Tippen eines vollständigen Datums im offenen Kalender dorthin', () => {
    render(<Harness />)
    fireEvent.click(input())

    fireEvent.change(input(), { target: { value: '05.03.2027' } })

    expect(heading().textContent).toContain('März 2027')
    expect(day('Freitag, 5. März 2027').closest('td').getAttribute('aria-selected')).toBe('true')
  })

  it('hebt den heutigen Tag auch hervor, wenn ein anderer Tag gewählt ist', () => {
    render(<Harness initialValue="2026-12-19" />)
    fireEvent.click(input())

    const today = day('Dienstag, 15. Dezember 2026')
    const selected = day('Samstag, 19. Dezember 2026')
    expect(today.getAttribute('aria-current')).toBe('date')
    expect(today.className).toContain('text-accent')
    expect(today.className).toContain('font-bold')
    expect(today.className).not.toContain('bg-accent')
    expect(selected.closest('td').getAttribute('aria-selected')).toBe('true')
    expect(selected.className).toContain('bg-accent')
    expect(selected.className).not.toContain('text-accent')
  })

  it('zeigt nur den Stil "ausgewählt", wenn heute gewählt ist', () => {
    render(<Harness initialValue="2026-12-15" />)
    fireEvent.click(input())

    const today = day('Dienstag, 15. Dezember 2026')
    expect(today.className).toContain('bg-accent')
    expect(today.className).toContain('text-white')
    expect(today.className).not.toContain('text-accent')
  })

  describe('Position', () => {
    const POPUP_HEIGHT = 360

    function mockLayout(fieldTop) {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        top: fieldTop, bottom: fieldTop + 48, left: 20, width: 300, height: 48, right: 320, x: 20, y: fieldTop,
      })
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(POPUP_HEIGHT)
    }

    afterEach(() => {
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    })

    function mockViewportWidth(compact) {
      vi.stubGlobal('matchMedia', (query) => ({ matches: compact, media: query }))
    }

    it('öffnet ab 1024 px unter dem Feld (2 px Abstand) und genauso breit', () => {
      mockViewportWidth(false)
      mockLayout(100)
      render(<Harness />)
      fireEvent.click(input())

      expect(calendar().style.top).toBe('150px')
      expect(calendar().style.left).toBe('20px')
      expect(calendar().style.width).toBe('300px')
    })

    it('ist bis 1023 px kompakt 270 px breit, linksbündig unter dem Feld', () => {
      mockViewportWidth(true)
      mockLayout(100)
      render(<Harness />)
      fireEvent.click(input())

      expect(calendar().style.top).toBe('150px')
      expect(calendar().style.left).toBe('20px')
      expect(calendar().style.width).toBe('270px')
    })

    it('bleibt auch ohne Platz unter dem Feld und verdeckt es nie', () => {
      vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(500)
      mockLayout(200)
      render(<Harness />)
      fireEvent.click(input())

      expect(calendar().style.top).toBe('250px')
      expect(calendar().style.maxHeight).toBe(`${500 - 8 - 250}px`)
    })
  })
})
