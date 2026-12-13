/** Schlüssel eines Modulnamens für die Zwischenspeicher: Schreibweise bleibt, Leerraum vereinheitlicht. */
export const nameKey = (name) => name.normalize('NFC').replace(/\s+/g, ' ').trim()
