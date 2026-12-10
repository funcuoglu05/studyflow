import { buildPasswordResetMail } from '../templates/passwordResetMail.js'

const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email'
const DEFAULT_FROM_NAME = 'StudyFlow'

function getSender() {
  const email = process.env.MAIL_FROM_ADDRESS
  if (!email) throw new Error('MAIL_FROM_ADDRESS ist nicht gesetzt')
  return { email, name: process.env.MAIL_FROM_NAME || DEFAULT_FROM_NAME }
}

async function sendMail({ to, subject, html, text }, apiKey) {
  const response = await fetch(BREVO_SEND_URL, {
    method: 'POST',
    headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: getSender(),
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  })
  if (!response.ok) throw new Error(`Brevo antwortete mit HTTP ${response.status}: ${await describeBrevoError(response)}`)
  const { messageId } = await response.json().catch(() => ({}))
  return messageId
}

// Brevo liefert Fehler als { code, message }, z. B. "unauthorized: Key not found" –
// ohne Key oder Mail-Inhalt, daher sicher fürs Log.
async function describeBrevoError(response) {
  const body = await response.json().catch(() => null)
  if (!body) return 'keine Fehlerbeschreibung'
  return [body.code, body.message].filter(Boolean).join(': ') || 'keine Fehlerbeschreibung'
}

export async function sendPasswordResetMail({ to, resetUrl }) {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') throw new Error('BREVO_API_KEY ist nicht gesetzt')
    // Nur lokal: Ohne Mail-Zugangsdaten den Link zum Testen in der Konsole ausgeben.
    console.info(`[Mail nicht versendet – BREVO_API_KEY fehlt] Passwort-Link für ${to}: ${resetUrl}`)
    return
  }
  const messageId = await sendMail({ to, ...buildPasswordResetMail({ resetUrl, logoUrl: process.env.MAIL_LOGO_URL }) }, apiKey)
  console.info(`Mail zum Zurücksetzen an Brevo übergeben (messageId ${messageId ?? 'unbekannt'})`)
}
