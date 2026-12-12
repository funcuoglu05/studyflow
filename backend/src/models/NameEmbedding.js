import mongoose from 'mongoose'

// Zwischenspeicher für Embeddings von Modulnamen, damit derselbe Name nur einmal angefragt wird.
// Bewusst ohne Benutzerbezug: nur der Name und sein Vektor (Float32, little-endian).
const nameEmbeddingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    vector: { type: Buffer, required: true },
  },
  { versionKey: false },
)

export const NameEmbedding = mongoose.model('NameEmbedding', nameEmbeddingSchema, 'nameEmbeddings')
