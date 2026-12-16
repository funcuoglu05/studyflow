import { describe, expect, it } from 'vitest'
import { scrollToFitBelow } from './popupPosition'

const VIEW = { viewTop: 0, viewBottom: 700, gap: 4, edge: 8 }
const at = (fieldTop, popupHeight = 360) => ({ ...VIEW, fieldTop, fieldBottom: fieldTop + 48, popupHeight })

describe('scrollToFitBelow', () => {
  it('scrollt nicht, wenn das Popup unter das Feld passt', () => {
    expect(scrollToFitBelow(at(100))).toBe(0)
  })

  it('scrollt so weit, dass das Popup unter dem Feld ganz sichtbar ist', () => {
    expect(scrollToFitBelow(at(400))).toBe(400 + 48 + 4 + 360 - (700 - 8))
  })

  it('scrollt nie so weit, dass das Feld oben verschwindet', () => {
    expect(scrollToFitBelow(at(200, 700))).toBe(200 - 8)
  })
})
