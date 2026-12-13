import { formatCredits } from './moduleForm'

export const MODULE_TONES = Object.freeze(['purple', 'teal'])

// Die letzten 3 Bytes einer MongoDB-ObjectId sind ein fortlaufender Zähler:
// Nacheinander angelegte Module wechseln so die Farbe, und jedes behält seine.
const OBJECT_ID_COUNTER_HEX_LENGTH = 6

export function getModuleTone(id = '') {
  const counter = Number.parseInt(id.slice(-OBJECT_ID_COUNTER_HEX_LENGTH), 16)
  const index = Number.isNaN(counter) ? 0 : counter % MODULE_TONES.length
  return MODULE_TONES[index]
}

/** "MAT-101 • 7,5 LP" – nur die vorhandenen Teile. */
export function formatModuleMeta({ code, credits }) {
  const parts = [code, credits == null ? null : `${formatCredits(credits)} LP`]
  return parts.filter(Boolean).join(' • ')
}
