/**
 * Das Popup liegt immer unter dem Feld. Wie weit muss der umgebende Bereich scrollen,
 * damit es ganz sichtbar ist? Höchstens so weit, dass das Feld selbst sichtbar bleibt.
 */
export function scrollToFitBelow({ fieldTop, fieldBottom, popupHeight, viewTop, viewBottom, gap, edge }) {
  const overflow = fieldBottom + gap + popupHeight - (viewBottom - edge)
  const fieldRoom = fieldTop - (viewTop + edge)
  return Math.max(0, Math.min(overflow, fieldRoom))
}

/**
 * Position eines kleinen Menüs (`position: fixed`) am Auslöser: darunter und rechtsbündig zum Auslöser;
 * ist unten (bis `viewBottom`) kein Platz, darüber. Nie über den linken oder rechten Bildschirmrand hinaus.
 */
export function placeMenu({ anchor, menuWidth, menuHeight, viewWidth, viewBottom, gap, edge }) {
  const fitsBelow = anchor.bottom + gap + menuHeight <= viewBottom - edge
  const fitsAbove = anchor.top - gap - menuHeight >= edge
  const top = fitsBelow || !fitsAbove ? anchor.bottom + gap : anchor.top - gap - menuHeight
  const left = Math.max(edge, Math.min(anchor.right - menuWidth, viewWidth - edge - menuWidth))
  return { top, left }
}
