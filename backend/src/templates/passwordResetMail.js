import { PASSWORD_RESET_TTL_MINUTES } from '../constants.js'

const SUBJECT = 'Setze dein StudyFlow-Passwort zurück'

// Inline-Styles, da viele Mail-Programme kein <style> unterstützen.
const COLORS = Object.freeze({
  ink: '#1e1440',
  inkSoft: '#2d2545',
  background: '#f3eeff',
  purple: '#8e44c6',
  teal: '#0cc6c0',
})

const LOGO_WIDTH = 180
const ALLOWED_LOGO_PROTOCOLS = ['https:', 'http:']

/** Liefert eine sichere absolute Logo-URL oder null (dann wird der Text-Schriftzug verwendet). */
function normalizeLogoUrl(logoUrl) {
  if (!logoUrl) return null
  try {
    const url = new URL(logoUrl)
    // href ist kodiert (z. B. " -> %22) und damit sicher im HTML-Attribut.
    return ALLOWED_LOGO_PROTOCOLS.includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

function renderBrand(logoUrl) {
  const src = normalizeLogoUrl(logoUrl)
  if (!src) {
    return `<td align="center" style="font-size:28px;font-weight:bold;font-style:italic;color:${COLORS.ink};">StudyFlow</td>`
  }
  return `<td align="center"><img src="${src}" width="${LOGO_WIDTH}" alt="StudyFlow" style="display:block;width:${LOGO_WIDTH}px;max-width:100%;height:auto;border:0;"></td>`
}

/**
 * @param {{ resetUrl: string, logoUrl?: string }} params
 *   resetUrl enthält nur Origin und Hex-Token, kein Nutzer-Input; logoUrl ist optional (absolute URL).
 */
export function buildPasswordResetMail({ resetUrl, logoUrl }) {
  const html = `<!DOCTYPE html>
<html lang="de">
  <body style="margin:0;padding:32px 16px;background:${COLORS.background};font-family:Arial,Helvetica,sans-serif;color:${COLORS.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:24px;padding:40px 32px;">
          <tr>${renderBrand(logoUrl)}</tr>
          <tr><td align="center" style="padding-top:24px;font-size:22px;font-weight:bold;">Passwort zurücksetzen</td></tr>
          <tr><td style="padding-top:16px;font-size:16px;line-height:1.5;color:${COLORS.inkSoft};">
            Hallo,<br><br>
            wir haben eine Anfrage zum Zurücksetzen deines Passworts erhalten.
            Klicke auf den Button, um ein neues Passwort festzulegen.
          </td></tr>
          <tr><td align="center" style="padding:32px 0;">
            <a href="${resetUrl}" style="display:inline-block;padding:14px 32px;border-radius:999px;background:${COLORS.purple};background-image:linear-gradient(90deg,${COLORS.purple},${COLORS.teal});color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;">Passwort zurücksetzen</a>
          </td></tr>
          <tr><td style="font-size:14px;line-height:1.5;color:${COLORS.inkSoft};">
            Der Link ist <strong>${PASSWORD_RESET_TTL_MINUTES} Minuten</strong> gültig und kann nur einmal verwendet werden.
            Falls du keine Anfrage gestellt hast, kannst du diese E-Mail ignorieren – dein Passwort bleibt unverändert.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`

  const text = [
    'Hallo,',
    '',
    'wir haben eine Anfrage zum Zurücksetzen deines StudyFlow-Passworts erhalten.',
    `Öffne diesen Link, um ein neues Passwort festzulegen: ${resetUrl}`,
    '',
    `Der Link ist ${PASSWORD_RESET_TTL_MINUTES} Minuten gültig und kann nur einmal verwendet werden.`,
    'Falls du keine Anfrage gestellt hast, kannst du diese E-Mail ignorieren.',
  ].join('\n')

  return { subject: SUBJECT, html, text }
}
