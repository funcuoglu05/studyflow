/**
 * Das Popup liegt immer unter dem Feld. Wie weit muss der umgebende Bereich scrollen,
 * damit es ganz sichtbar ist? Höchstens so weit, dass das Feld selbst sichtbar bleibt.
 */
export function scrollToFitBelow({ fieldTop, fieldBottom, popupHeight, viewTop, viewBottom, gap, edge }) {
  const overflow = fieldBottom + gap + popupHeight - (viewBottom - edge)
  const fieldRoom = fieldTop - (viewTop + edge)
  return Math.max(0, Math.min(overflow, fieldRoom))
}
