// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { getMe } from '../../api/authService'
import { PATHS } from '../../routes/paths'

vi.mock('../../api/authService', async (importOriginal) => ({
  ...(await importOriginal()),
  getMe: vi.fn(),
}))

const NOT_LOGGED_IN = Object.assign(new Error('Nicht angemeldet'), { status: 401 })
const LOGO = { name: 'StudyFlow' }

function renderAppAt(path) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('StudyFlow-Logo', () => {
  afterEach(cleanup)

  it('ist im App-Layout ein reines Bild ohne Link', async () => {
    getMe.mockResolvedValue({ name: 'Lea' })
    renderAppAt(PATHS.DASHBOARD)

    const header = within(await screen.findByRole('banner'))
    const logo = header.getByRole('img', LOGO)
    expect(logo.closest('a')).toBeNull()
    expect(logo.querySelector('a, button, [tabindex]')).toBeNull()
    expect(header.queryByRole('link', LOGO)).toBeNull()
  })

  it.each([PATHS.HOME, PATHS.LOGIN, PATHS.REGISTER, PATHS.FORGOT_PASSWORD, PATHS.RESET_PASSWORD])(
    'verlinkt ohne Anmeldung auf %s zur Startseite',
    async (path) => {
      getMe.mockRejectedValue(NOT_LOGGED_IN)
      renderAppAt(path)

      const logo = await screen.findByRole('link', LOGO)
      expect(logo.getAttribute('href')).toBe(PATHS.HOME)
    },
  )
})
