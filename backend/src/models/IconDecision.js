import mongoose from 'mongoose'

// Zwischenspeicher für die Icon-Wahl des Sprachmodells, ohne Benutzerbezug.
// version: ICON_DECISION_VERSION bei der Anfrage; ältere Einträge werden neu berechnet.
// icon: null = das Modell fand kein passendes Icon.
const iconDecisionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    version: { type: Number, required: true },
    icon: { type: String, default: null },
  },
  { versionKey: false },
)

export const IconDecision = mongoose.model('IconDecision', iconDecisionSchema, 'iconDecisions')
