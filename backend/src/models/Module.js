import mongoose from 'mongoose'
import { MODULE_LIMITS } from '../constants.js'
import { isValidCredits } from '../validators/moduleValidators.js'

const moduleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: MODULE_LIMITS.nameMaxLength,
    },
    code: { type: String, trim: true, maxlength: MODULE_LIMITS.codeMaxLength },
    credits: {
      type: Number,
      validate: { validator: isValidCredits, message: 'Ungültige Leistungspunkte' },
    },
    lecturer: { type: String, trim: true, maxlength: MODULE_LIMITS.lecturerMaxLength },
    // Beides wird automatisch aus Name und Kürzel bestimmt (aiClassificationService),
    // nie vom Client gesetzt. subjectCategory: OpenAlex-Subfield- oder Field-ID, null = keine
    // Kategorie erkannt, fehlend = noch nicht klassifiziert (wird beim Laden nachgeholt).
    subjectCategory: { type: Number },
    icon: { type: String },
    // ICON_DECISION_VERSION, mit der das Icon bestimmt wurde; fehlt oder 0 = noch ohne Sprachmodell.
    iconVersion: { type: Number },
  },
  { timestamps: true }
)

moduleSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    ret.userId = ret.userId.toString()
    delete ret._id
    delete ret.__v
    delete ret.iconVersion
    return ret
  },
})

export const Module = mongoose.model('Module', moduleSchema)
