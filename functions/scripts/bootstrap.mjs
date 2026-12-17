// One-time setup, run from your own machine (never deployed):
//
//   cd functions
//   OWNER_EMAIL=owner@yourdomain.com PROJECT_ID=your-project npm run bootstrap
//
// Credentials, in order: GOOGLE_APPLICATION_CREDENTIALS / `gcloud auth application-default login`,
// else the account you're logged into with `firebase login` (no gcloud needed).
//
// 1. Gives OWNER_EMAIL the "owner" role (custom claim + users doc).
//    The account must already exist — create it on the site's customer sign-up first.
// 2. Seeds the 10-product catalogue if the products collection is empty
//    (pass SEED=force to overwrite existing products).
import { readFileSync, existsSync, writeFileSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { seedProducts } from '../../src/data/products.js'

const { OWNER_EMAIL, PROJECT_ID, SEED } = process.env
if (!OWNER_EMAIL || !PROJECT_ID) {
  console.error('Set OWNER_EMAIL and PROJECT_ID, e.g.\n  OWNER_EMAIL=owner@example.com PROJECT_ID=leaf-salon npm run bootstrap')
  process.exit(1)
}

function credential() {
  const adc = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || [join(process.env.APPDATA || '', 'gcloud/application_default_credentials.json'), join(homedir(), '.config/gcloud/application_default_credentials.json')].find(existsSync)
  if (adc) return applicationDefault()
  // Fall back to the Firebase CLI login (firebase-tools' public OAuth client), handed to the
  // SDK as a short-lived ADC file that is deleted when the script exits.
  const store = join(homedir(), '.config/configstore/firebase-tools.json')
  const token = existsSync(store) && JSON.parse(readFileSync(store, 'utf8')).tokens?.refresh_token
  if (!token) {
    console.error('No credentials. Run `firebase login` (or `gcloud auth application-default login`) first.')
    process.exit(1)
  }
  const file = join(tmpdir(), `leaf-bootstrap-${process.pid}.json`)
  writeFileSync(file, JSON.stringify({
    type: 'authorized_user',
    client_id: process.env.FIREBASE_CLIENT_ID || '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
    client_secret: process.env.FIREBASE_CLIENT_SECRET || 'j9iVZfS8kkCEFUPaAeJV0sAi',
    refresh_token: token,
    quota_project_id: PROJECT_ID,
  }), { mode: 0o600 })
  process.on('exit', () => rmSync(file, { force: true }))
  process.env.GOOGLE_APPLICATION_CREDENTIALS = file
  return applicationDefault()
}

initializeApp({ credential: credential(), projectId: PROJECT_ID })
const auth = getAuth()
const db = getFirestore()

try {
  const existing = await db.collection('products').limit(1).get()
  if (existing.empty || SEED === 'force') {
    const batch = db.batch()
    seedProducts.forEach(({ id, ...p }) => batch.set(db.doc(`products/${id}`), { ...p, active: true, image: '', updatedAt: FieldValue.serverTimestamp() }))
    await batch.commit()
    console.log(`✓ Seeded ${seedProducts.length} products — update names, prices and stock in Dashboard → Products.`)
  } else {
    console.log('• Products already exist — skipped seeding (SEED=force to overwrite).')
  }

  const settings = await db.doc('settings/store').get()
  if (!settings.exists) await db.doc('settings/store').set({ whatsappNumber: '', notice: '' })
  const owner = await auth.getUserByEmail(OWNER_EMAIL).catch((e) => {
    if (e.code === 'auth/user-not-found') return null
    throw e
  })
  if (!owner) {
    console.error(`• No account for ${OWNER_EMAIL} yet — sign in on the site (e.g. Continue with Google), then re-run.`)
    process.exitCode = 1
  } else {
    await auth.setCustomUserClaims(owner.uid, { ...(owner.customClaims || {}), role: 'owner' })
    await db.doc(`users/${owner.uid}`).set({ email: OWNER_EMAIL, role: 'owner', name: owner.displayName || 'Leaf Owner', createdAt: FieldValue.serverTimestamp() }, { merge: true })
    console.log(`✓ ${OWNER_EMAIL} is now the Owner (sign out and back in to pick up the role).`)
  }
  console.log('Done.')
} catch (e) {
  const denied = e?.code === 7 || /permission|PERMISSION_DENIED|insufficient/i.test(e?.message || '')
  console.error(denied
    ? `✗ The logged-in account has no admin access to ${PROJECT_ID}. Add it under Firebase console → Project settings → Users and permissions, or run \`firebase login:add\` with the project's owner account.`
    : `✗ ${e?.message || e}`)
  process.exitCode = 1
}
