import { firebaseEnabled } from './firebase.js'
import { firebaseBackend } from './backend.firebase.js'
import { demoBackend } from './backend.demo.js'

/** One API for the whole app. Firebase when configured, otherwise the in-browser demo. */
export const backend = firebaseEnabled ? firebaseBackend : demoBackend
export const isDemo = backend.mode === 'demo'
export { demoAccounts, DEMO_PASSWORD } from './backend.demo.js'
