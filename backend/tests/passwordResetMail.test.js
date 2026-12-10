import { describe, it, expect } from 'vitest'
import { buildPasswordResetMail } from '../src/templates/passwordResetMail.js'

const RESET_URL = 'http://localhost:5173/reset-password?token=abc123'
const LOGO_URL = 'https://studyflow.example.com/email-logo.png'

describe('Mail-Vorlage "Passwort zurücksetzen"', () => {
  it('zeigt mit MAIL_LOGO_URL das Logo zentriert statt des Schriftzugs', () => {
    const { html } = buildPasswordResetMail({ resetUrl: RESET_URL, logoUrl: LOGO_URL })

    expect(html).toContain(`<td align="center"><img src="${LOGO_URL}" width="180" alt="StudyFlow"`)
    expect(html).not.toMatch(/font-style:italic[^>]*>StudyFlow</)
  })

  it('verwendet ohne Logo-URL den Text-Schriftzug', () => {
    const { html } = buildPasswordResetMail({ resetUrl: RESET_URL })

    expect(html).not.toContain('<img')
    expect(html).toMatch(/font-style:italic[^>]*>StudyFlow</)
  })

  it.each(['kein-url', 'javascript:alert(1)', '/relativ/email-logo.png'])(
    'fällt bei ungültiger Logo-URL "%s" auf den Schriftzug zurück',
    (logoUrl) => {
      const { html } = buildPasswordResetMail({ resetUrl: RESET_URL, logoUrl })

      expect(html).not.toContain('<img')
    }
  )

  it('enthält Button, Link und Hinweis auf 30 Minuten Gültigkeit', () => {
    const { subject, html, text } = buildPasswordResetMail({ resetUrl: RESET_URL, logoUrl: LOGO_URL })

    expect(subject).toContain('Passwort')
    expect(html).toContain(`href="${RESET_URL}"`)
    expect(html).toContain('Passwort zurücksetzen</a>')
    expect(html).toContain('30 Minuten')
    expect(text).toContain(RESET_URL)
  })
})
