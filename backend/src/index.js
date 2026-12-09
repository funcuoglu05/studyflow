import 'dotenv/config'
import app from './app.js'
import { connect } from './db.js'

const PORT = process.env.PORT || 3000

try {
  await connect()
  console.log('Datenbank verbunden')
} catch (err) {
  console.warn('Datenbank nicht verbunden:', err.message)
}

app.listen(PORT, () => console.log(`Server läuft auf http://localhost:${PORT}`))