import mongoose from 'mongoose'
import { NAME_MAX_LENGTH } from '../constants.js'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: NAME_MAX_LENGTH },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Ein Konto braucht ein Passwort oder eine verknüpfte Anbieter-Identität.
    passwordHash: {
      type: String,
      required: [
        function () { return !this.googleId && !this.microsoftId },
        'Passwort, Google- oder Microsoft-Konto erforderlich',
      ],
    },
    googleId: { type: String, unique: true, sparse: true },
    // Format "<tid>:<oid>", da die oid nur innerhalb eines Tenants eindeutig ist
    microsoftId: { type: String, unique: true, sparse: true },
    // Sitzungen, die vor diesem Zeitpunkt begonnen haben, sind ungültig.
    passwordChangedAt: Date,
    // Nur der SHA-256-Hash des Reset-Tokens wird gespeichert; ein neues Token ersetzt das alte.
    passwordResetTokenHash: { type: String, index: { unique: true, sparse: true } },
    passwordResetExpiresAt: Date,
  },
  { timestamps: true }
)

/** @param {number} issuedAtSeconds iat-Claim des JWT (Sekunden) */
userSchema.methods.changedPasswordAfter = function (issuedAtSeconds) {
  if (!this.passwordChangedAt) return false
  // iat hat nur Sekundengenauigkeit; eine Anmeldung in derselben Sekunde bleibt gültig.
  return issuedAtSeconds < Math.floor(this.passwordChangedAt.getTime() / 1000)
}

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.passwordHash
    delete ret.googleId
    delete ret.microsoftId
    delete ret.passwordChangedAt
    delete ret.passwordResetTokenHash
    delete ret.passwordResetExpiresAt
    return ret
  },
})

export const User = mongoose.model('User', userSchema)