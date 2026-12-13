// Berechnet Module neu, deren Icon aus einer älteren Version stammt oder die vorgemerkt sind, z. B.
// weil Cloudflare beim Anlegen nicht erreichbar war (npm run icons:update, nutzt MONGODB_URI und CF_* aus .env).
import 'dotenv/config'
import { connect, disconnect } from '../src/db.js'
import { reclassifyOutdatedModules } from '../src/services/moduleReclassificationService.js'

await connect()
try {
  const { resolved, failed, updated } = await reclassifyOutdatedModules()
  console.log(`${resolved} Vormerkungen erledigt, ${updated} Icons geändert, ${failed} Namen weiter offen.`)
} finally {
  await disconnect()
}
