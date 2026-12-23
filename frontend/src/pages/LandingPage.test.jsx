// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { PATHS } from '../routes/paths'
import { LANDING_TITLE } from './LandingPage'

vi.mock('../api/authService', () => ({ getMe: vi.fn() }))
// Das Dashboard lädt nach der Weiterleitung seine Daten; hier nie im Netz.
vi.mock('../api/dashboardService', () => ({ getDashboard: vi.fn(() => new Promise(() => {})) }))
vi.mock('../api/modulesService', () => ({ listModules: vi.fn(() => new Promise(() => {})) }))

const NOT_LOGGED_IN = Object.assign(new Error('Nicht angemeldet'), { status: 401 })

function renderAppAt(path) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Startseite', () => {
  beforeEach(() => {
    getMe.mockReset()
  })

  afterEach(cleanup)

  describe('ohne Anmeldung', () => {
    beforeEach(() => {
      getMe.mockRejectedValue(NOT_LOGGED_IN)
    })

    it('wird unter "/" angezeigt und setzt den Seitentitel', async () => {
      renderAppAt(PATHS.HOME)

      expect(await screen.findByRole('heading', { level: 1, name: /Dein Studium\./ })).toBeDefined()
      expect(screen.getByRole('heading', { name: 'Alles, was du für dein Studium brauchst' })).toBeDefined()
      expect(screen.getByAltText('Beispielansicht des StudyFlow-Dashboards')).toBeDefined()
      await waitFor(() => expect(document.title).toBe(LANDING_TITLE))
    })

    it('verlinkt die Buttons auf Anmeldung und Registrierung', async () => {
      renderAppAt(PATHS.HOME)
      await screen.findByRole('heading', { level: 1 })

      const header = within(screen.getByRole('banner'))
      expect(header.getByRole('link', { name: 'Anmelden' }).getAttribute('href')).toBe(PATHS.LOGIN)
      expect(header.getByRole('link', { name: 'Registrieren' }).getAttribute('href')).toBe(PATHS.REGISTER)

      const main = within(screen.getByRole('main'))
      expect(main.getByRole('link', { name: 'Jetzt registrieren' }).getAttribute('href')).toBe(PATHS.REGISTER)
      expect(main.getByRole('link', { name: 'Anmelden' }).getAttribute('href')).toBe(PATHS.LOGIN)
    })
  })

  it('leitet angemeldete Personen zum Dashboard weiter', async () => {
    getMe.mockResolvedValue({ name: 'Lea' })
    renderAppAt(PATHS.HOME)

    expect(await screen.findByRole('heading', { level: 1, name: 'Hallo Lea! Das steht als Nächstes an:' })).toBeDefined()
    expect(window.location.pathname).toBe(PATHS.DASHBOARD)
    expect(screen.queryByRole('heading', { name: /Dein Studium\./ })).toBeNull()
  })
})
