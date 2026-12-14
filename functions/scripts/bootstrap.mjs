// One-time setup, run from your own machine (never deployed):
//
//   cd functions
//   gcloud auth application-default login        # or set GOOGLE_APPLICATION_CREDENTIALS
//   OWNER_EMAIL=owner@yourdomain.com PROJECT_ID=your-project npm run bootstrap
//
// 1. Gives OWNER_EMAIL the "owner" role (custom claim + users doc).
//    The account must already exist — create it on the site's customer sign-up first.
// 2. Seeds the 10-product catalogue if the products collection is empty
//    (pass SEED=force to overwrite existing products).
import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { seedProducts } from '../../src/data/products.js'

const { OWNER_EMAIL, PROJECT_ID, SEED } = process.env
if (!OWNER_EMAIL || !PROJECT_ID) {
  console.error('Set OWNER_EMAIL and PROJECT_ID, e.g.\n  OWNER_EMAIL=owner@example.com PROJECT_ID=leaf-salon npm run bootstrap')
  process.exit(1)
}

initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID })
const auth = getAuth()
const db = getFirestore()

const owner = await auth.getUserByEmail(OWNER_EMAIL).catch(() => null)
if (!owner) {
  console.error(`No account for ${OWNER_EMAIL}. Sign up on the site first, then re-run.`)
  process.exit(1)
}
await auth.setCustomUserClaims(owner.uid, { ...(owner.customClaims || {}), role: 'owner' })
await db.doc(`users/${owner.uid}`).set({ email: OWNER_EMAIL, role: 'owner', name: owner.displayName || 'Leaf Owner', createdAt: FieldValue.serverTimestamp() }, { merge: true })
console.log(`✓ ${OWNER_EMAIL} is now the Owner (sign out and back in to pick up the role).`)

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
console.log('Done.')
