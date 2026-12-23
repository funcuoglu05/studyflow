import { describe, expect, it } from 'vitest'
import { placeMenu, scrollToFitBelow } from './popupPosition'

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

describe('placeMenu', () => {
  const MENU = { menuWidth: 176, menuHeight: 140, viewWidth: 393, gap: 4, edge: 8 }
  const anchor = (top, right) => ({ top, bottom: top + 21, right, left: right - 100 })

  it('öffnet unter dem Auslöser, rechtsbündig', () => {
    expect(placeMenu({ ...MENU, anchor: anchor(200, 350), viewBottom: 852 })).toEqual({ top: 225, left: 174 })
  })

  it('öffnet darüber, wenn unten bis zur Menüleiste kein Platz ist', () => {
    // Menüleiste ab 780 px: unten wären 700 + 21 + 4 + 140 = 865 > 772
    expect(placeMenu({ ...MENU, anchor: anchor(700, 350), viewBottom: 780 })).toEqual({ top: 556, left: 174 })
  })

  it('bleibt unten, wenn auch oben kein Platz ist', () => {
    expect(placeMenu({ ...MENU, anchor: anchor(60, 350), viewBottom: 200 }).top).toBe(85)
  })

  it('ragt weder links noch rechts über den Bildschirmrand', () => {
    expect(placeMenu({ ...MENU, anchor: anchor(200, 120), viewBottom: 852 }).left).toBe(8)
    expect(placeMenu({ ...MENU, anchor: anchor(200, 400), viewBottom: 852 }).left).toBe(393 - 8 - 176)
  })
})
