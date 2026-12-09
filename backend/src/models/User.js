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
  },
  { timestamps: true }
)

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.passwordHash
    delete ret.googleId
    delete ret.microsoftId
    return ret
  },
})

export const User = mongoose.model('User', userSchema)