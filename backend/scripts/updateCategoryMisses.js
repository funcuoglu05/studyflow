// Berechnet Module nach, deren Name in categoryMisses vorgemerkt ist, z. B. weil Cloudflare beim
// Anlegen nicht erreichbar war (npm run icons:update, nutzt MONGODB_URI und CF_* aus .env).
import 'dotenv/config'
import { connect, disconnect } from '../src/db.js'
import { reclassifyMissedModules } from '../src/services/moduleReclassificationService.js'

await connect()
try {
  const { resolved, failed, updated } = await reclassifyMissedModules()
  console.log(`${resolved} Namen erledigt, ${updated} Module aktualisiert, ${failed} Namen weiter offen.`)
} finally {
  await disconnect()
}
