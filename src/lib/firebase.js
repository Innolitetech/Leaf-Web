// Firebase is initialised only when the web config is present in .env.
// Without it the site runs in DEMO MODE (see backend.demo.js).
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getFunctions } from 'firebase/functions'

const env = import.meta.env

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
}

export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId)

const existing = firebaseEnabled ? getApps()[0] : null
export const app = firebaseEnabled ? (existing || initializeApp(config)) : null

// ── App Check (optional) ── must start before any other service makes a request.
// Set VITE_FIREBASE_APPCHECK_SITE_KEY to a reCAPTCHA Enterprise site key, then turn on
// enforcement for Firestore / Auth / Functions in the Firebase console.
if (app && !existing && env.VITE_FIREBASE_APPCHECK_SITE_KEY) {
  const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check')
  // In dev, the SDK logs a debug token to the console: register it under App Check → Apps → Manage debug tokens.
  if (env.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(env.VITE_FIREBASE_APPCHECK_SITE_KEY),
    isTokenAutoRefreshEnabled: true,
  })
}

export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
export const functions = app ? getFunctions(app, env.VITE_FIREBASE_REGION || 'asia-south1') : null

// ── Analytics ── production builds only, loaded off the critical path, skipped where unsupported.
if (app && !existing && env.PROD && config.measurementId) {
  import('firebase/analytics')
    .then(async ({ getAnalytics, isSupported }) => {
      if (await isSupported()) getAnalytics(app)
    })
    .catch(() => {})
}
