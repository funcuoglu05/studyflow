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

// Express 5 übergibt Startfehler (z. B. Port belegt) an den Callback statt sie zu werfen.
app.listen(PORT, (error) => {
  if (error) {
    const hint = error.code === 'EADDRINUSE' ? ' – läuft bereits ein anderer Backend-Prozess?' : ''
    console.error(`Server konnte nicht auf Port ${PORT} starten: ${error.message}${hint}`)
    process.exit(1)
  }
  console.log(`Server läuft auf http://localhost:${PORT}`)
})