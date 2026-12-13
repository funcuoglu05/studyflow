import mongoose from 'mongoose'

// Tageszähler für das kostenlose Cloudflare-Kontingent; Tage nach UTC wie bei Cloudflare.
const aiUsageSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, unique: true },
    neurons: { type: Number, required: true },
  },
  { versionKey: false },
)

export const AiUsage = mongoose.model('AiUsage', aiUsageSchema, 'aiUsage')
