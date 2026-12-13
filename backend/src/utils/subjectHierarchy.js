/**
 * Icon-Vererbung über die OpenAlex-Hierarchie: Ein Subfield ohne eigenes Icon erbt das seines
 * Fields, ein Field das seiner Domain. (Topics werden über ihr Subfield abgebildet.)
 * taxonomy: { fields: [{ id, domain }], subfields: [{ id, field }] }
 * icons: { domains | fields | subfields: { [id]: { icon } } }
 */
export function createIconResolver({ fields, subfields }, icons) {
  const fieldOf = new Map(subfields.map(({ id, field }) => [id, field]))
  const domainOf = new Map(fields.map(({ id, domain }) => [id, domain]))
  const ownIcon = (level, id) => icons[level]?.[id]?.icon ?? null

  const fieldIcon = (fieldId) => ownIcon('fields', fieldId) ?? ownIcon('domains', domainOf.get(fieldId))
  const subfieldIcon = (subfieldId) => ownIcon('subfields', subfieldId) ?? fieldIcon(fieldOf.get(subfieldId))

  /** Icon für eine Subfield- oder Field-ID, null für unbekannte IDs. */
  return function iconForCategory(categoryId) {
    if (fieldOf.has(categoryId)) return subfieldIcon(categoryId)
    if (domainOf.has(categoryId)) return fieldIcon(categoryId)
    return null
  }
}
