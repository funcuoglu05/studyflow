import mongoose from 'mongoose'

// Modulnamen, die ohne KI zugeordnet wurden, zum Nachberechnen (npm run icons:update).
// Bewusst ohne Benutzerbezug: nur der normalisierte Name und wie oft er vorkam.
const categoryMissSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    lastSeenAt: { type: Date },
  },
  { versionKey: false },
)

export const CategoryMiss = mongoose.model('CategoryMiss', categoryMissSchema, 'categoryMisses')
