const API_BASE_URL = 'https://api.cloudflare.com/client/v4/accounts'

/**
 * Ruft ein Modell von Cloudflare Workers AI auf und liefert dessen `result`.
 * Wirft bei fehlenden Zugangsdaten, Timeout, Limit oder HTTP-Fehler; die Meldungen enthalten
 * nie Konto-ID oder Token.
 */
export async function runAiModel(model, input, { timeoutMs }) {
  const { CF_ACCOUNT_ID: accountId, CF_AI_TOKEN: token } = process.env
  if (!accountId || !token) throw new Error('CF_ACCOUNT_ID oder CF_AI_TOKEN ist nicht gesetzt')

  const response = await fetch(`${API_BASE_URL}/${accountId}/ai/run/${model}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) throw new Error(`Cloudflare antwortete mit HTTP ${response.status}`)
  return (await response.json())?.result
}
