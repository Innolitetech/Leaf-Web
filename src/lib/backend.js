import { demoBackend } from './backend.demo.js'

const firebaseEnabled = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID &&
    import.meta.env.VITE_FIREBASE_APP_ID,
)

let fbPromise = null
const loadFirebase = () => (fbPromise ||= import('./backend.firebase.js').then((m) => m.firebaseBackend))

const lazyAsync = (method) => async (...args) => (await loadFirebase())[method](...args)
const lazySub = (method) => (...args) => {
  let disposed = false
  let unsub = null
  loadFirebase().then((fb) => {
    if (!disposed) unsub = fb[method](...args)
  })
  return () => {
    disposed = true
    unsub?.()
  }
}

const firebaseProxy = {
  mode: 'firebase',
  init() {
    loadFirebase().then((fb) => fb.init?.())
  },
  onAuthChange: lazySub('onAuthChange'),
  signIn: lazyAsync('signIn'),
  signUp: lazyAsync('signUp'),
  signInWithGoogle: lazyAsync('signInWithGoogle'),
  signOut: lazyAsync('signOut'),
  resetPassword: lazyAsync('resetPassword'),
  updateProfile: lazyAsync('updateProfile'),
  subscribeProducts: lazySub('subscribeProducts'),
  saveProduct: lazyAsync('saveProduct'),
  deleteProduct: lazyAsync('deleteProduct'),
  seedCatalogue: lazyAsync('seedCatalogue'),
  createOrder: lazyAsync('createOrder'),
  subscribeOrders: lazySub('subscribeOrders'),
  updateOrderStatus: lazyAsync('updateOrderStatus'),
  trackOrder: lazyAsync('trackOrder'),
  subscribeMuhurtham: lazySub('subscribeMuhurtham'),
  saveMuhurtham: lazyAsync('saveMuhurtham'),
  deleteMuhurtham: lazyAsync('deleteMuhurtham'),
  subscribeUsers: lazySub('subscribeUsers'),
  setUserRole: lazyAsync('setUserRole'),
  subscribeSettings: lazySub('subscribeSettings'),
  saveSettings: lazyAsync('saveSettings'),
}

/** One API for the whole app. Firebase is dynamically imported only when configured. */
export const backend = firebaseEnabled ? firebaseProxy : demoBackend
export const isDemo = !firebaseEnabled
export { demoAccounts, DEMO_PASSWORD } from './backend.demo.js'
