// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App'
import { PATHS } from '../routes/paths'
import { LANDING_TITLE } from './LandingPage'

function renderAppAt(path) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('Startseite', () => {
  afterEach(cleanup)

  it('wird unter "/" angezeigt und setzt den Seitentitel', () => {
    renderAppAt(PATHS.HOME)

    expect(screen.getByRole('heading', { level: 1, name: /Dein Studium\./ })).toBeDefined()
    expect(screen.getByRole('heading', { name: 'Alles, was du für dein Studium brauchst' })).toBeDefined()
    expect(screen.getByAltText('Beispielansicht des StudyFlow-Dashboards')).toBeDefined()
    expect(document.title).toBe(LANDING_TITLE)
  })

  it('verlinkt die Buttons auf Anmeldung und Registrierung', () => {
    renderAppAt(PATHS.HOME)

    const header = within(screen.getByRole('banner'))
    expect(header.getByRole('link', { name: 'Anmelden' }).getAttribute('href')).toBe(PATHS.LOGIN)
    expect(header.getByRole('link', { name: 'Registrieren' }).getAttribute('href')).toBe(PATHS.REGISTER)

    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'Jetzt registrieren' }).getAttribute('href')).toBe(PATHS.REGISTER)
    expect(main.getByRole('link', { name: 'Anmelden' }).getAttribute('href')).toBe(PATHS.LOGIN)
  })

  it.each([
    [PATHS.LOGIN, 'Anmelden'],
    [PATHS.REGISTER, 'Registrieren'],
  ])('zeigt unter %s vorerst eine Platzhalterseite', (path, title) => {
    renderAppAt(path)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeDefined()
  })
})
