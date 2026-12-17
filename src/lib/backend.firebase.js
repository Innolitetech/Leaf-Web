// ─────────────────────────────────────────────────────────────
// FIREBASE BACKEND — Auth + Firestore + callable Cloud Functions.
// Role-sensitive writes (order status, roles, tracking) go through
// Cloud Functions (functions/src/index.js) which use the Admin SDK
// and enforce the same rules as src/data/roles.js.
// ─────────────────────────────────────────────────────────────
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut as fbSignOut, sendPasswordResetEmail, updateProfile as fbUpdateProfile,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
} from 'firebase/auth'
import {
  collection, doc, onSnapshot, query, where, orderBy, setDoc, updateDoc, deleteDoc,
  addDoc, serverTimestamp, writeBatch, getDoc,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { auth, db, functions } from './firebase.js'
import { seedProducts } from '../data/products.js'
import { makeOrderCode, totals } from './orderUtils.js'

const call = (name) => async (data) => {
  try {
    return (await httpsCallable(functions, name)(data)).data
  } catch (e) {
    throw new Error(e.message?.replace(/^.*?: /, '') || 'Something went wrong.')
  }
}
const ms = (v) => (v?.toMillis ? v.toMillis() : v)
const withId = (d) => {
  const x = d.data()
  return { id: d.id, ...x, createdAt: ms(x.createdAt), updatedAt: ms(x.updatedAt) }
}
const friendly = (e) => {
  const map = {
    'auth/invalid-credential': 'That email and password don’t match an account.',
    'auth/user-not-found': 'That email and password don’t match an account.',
    'auth/wrong-password': 'That email and password don’t match an account.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Use at least 6 characters for your password.',
    'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/account-exists-with-different-credential': 'This email already has a Leaf account. Sign in with your password instead.',
    'auth/unauthorized-domain': 'Google sign-in isn’t enabled for this website address yet.',
    'auth/operation-not-allowed': 'This sign-in method isn’t enabled yet.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
  }
  return new Error(map[e.code] || e.message)
}

const isGoogleUser = (u) => u.providerData.some((p) => p.providerId === 'google.com')

// First Google sign-in has no users/{uid} doc yet: create the customer profile once.
// (Rules only allow role 'user' here; OWNER_EMAILS promotion happens server-side.)
const ensuring = new Map()
function ensureProfile(u) {
  if (!ensuring.has(u.uid)) {
    const ref = doc(db, 'users', u.uid)
    ensuring.set(u.uid, getDoc(ref).then((snap) => {
      if (snap.exists()) return
      return setDoc(ref, { name: (u.displayName || '').slice(0, 100), phone: '', email: u.email || '', role: 'user', createdAt: serverTimestamp() })
    }).catch((e) => {
      ensuring.delete(u.uid)
      throw e
    }))
  }
  return ensuring.get(u.uid)
}

async function profileOf(u) {
  const [snap, token] = await Promise.all([
    getDoc(doc(db, 'users', u.uid)).catch(() => null),
    u.getIdTokenResult().catch(() => null),
  ])
  const d = snap?.data() || {}
  return { uid: u.uid, email: u.email, name: d.name || u.displayName || '', phone: d.phone || '', role: d.role || token?.claims?.role || 'user' }
}

const googleProvider = () => {
  const p = new GoogleAuthProvider()
  p.setCustomParameters({ prompt: 'select_account' })
  return p
}

export const firebaseBackend = {
  mode: 'firebase',
  init() {},

  // ── auth ── role comes from users/{uid} (mirrors the custom claim set by setUserRole)
  onAuthChange(cb) {
    // Completes a Google sign-in that fell back to a full-page redirect.
    getRedirectResult(auth).catch((e) => console.warn(friendly(e).message))
    let unsubDoc = () => {}
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      unsubDoc()
      if (!u) return cb(null)
      unsubDoc = onSnapshot(doc(db, 'users', u.uid), async (snap) => {
        if (!snap.exists() && isGoogleUser(u)) ensureProfile(u).catch((e) => console.warn(e))
        const d = snap.data() || {}
        const token = await u.getIdTokenResult()
        if (d.role && token.claims.role !== d.role) await u.getIdToken(true) // pick up new claim
        const role = d.role || token.claims.role || 'user'
        cb({ uid: u.uid, email: u.email, name: d.name || u.displayName || '', phone: d.phone || '', role })
      }, async () => {
        const token = await u.getIdTokenResult().catch(() => null)
        cb({ uid: u.uid, email: u.email, name: u.displayName || '', phone: '', role: token?.claims?.role || 'user' })
      })
    })
    return () => (unsubDoc(), unsubAuth())
  },
  async signIn(email, password) {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
      return await profileOf(user)
    } catch (e) {
      throw friendly(e)
    }
  },
  /** Resolves to the signed-in user, or null if the person closed the Google window. */
  async signInWithGoogle() {
    try {
      const { user } = await signInWithPopup(auth, googleProvider())
      await ensureProfile(user)
      return await profileOf(user)
    } catch (e) {
      if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return null
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, googleProvider())
        return new Promise(() => {}) // the page is navigating away
      }
      throw friendly(e)
    }
  },
  async signUp({ name, email, phone, password }) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await fbUpdateProfile(cred.user, { displayName: name })
      // rules only allow role:'user' here; staff roles are granted by setUserRole.
      await setDoc(doc(db, 'users', cred.user.uid), { name, phone, email: email.trim(), role: 'user', createdAt: serverTimestamp() })
      return { uid: cred.user.uid, email, name, phone, role: 'user' }
    } catch (e) {
      throw friendly(e)
    }
  },
  signOut: () => fbSignOut(auth),
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email.trim())
      return 'Check your inbox — we’ve sent a password reset link.'
    } catch (e) {
      throw friendly(e)
    }
  },
  async updateProfile(patch) {
    await updateDoc(doc(db, 'users', auth.currentUser.uid), { name: patch.name, phone: patch.phone })
  },

  // ── products ──
  subscribeProducts(cb, { includeHidden = false } = {}) {
    const q = includeHidden ? query(collection(db, 'products'), orderBy('order')) : query(collection(db, 'products'), where('active', '==', true), orderBy('order'))
    return onSnapshot(q, (s) => {
      const list = s.docs.map(withId)
      // Before the catalogue is seeded, show the sample catalogue read-only.
      cb(list.length ? list : includeHidden ? [] : seedProducts.map((p) => ({ ...p, active: true, image: '', _unseeded: true })))
    }, () => cb(seedProducts.map((p) => ({ ...p, active: true, image: '', _unseeded: true }))))
  },
  async saveProduct({ id, ...p }) {
    await setDoc(doc(db, 'products', id), { ...p, updatedAt: serverTimestamp() }, { merge: true })
  },
  deleteProduct: (id) => deleteDoc(doc(db, 'products', id)),
  async seedCatalogue() {
    const b = writeBatch(db)
    seedProducts.forEach(({ id, ...p }) => b.set(doc(db, 'products', id), { ...p, active: true, image: '', updatedAt: serverTimestamp() }))
    await b.commit()
  },

  // ── orders ──
  async createOrder({ customer, items }) {
    const u = auth.currentUser
    if (!u) throw new Error('Please sign in to send an order request.')
    const lines = items.map((i) => ({ id: i.id, name: i.name, size: i.size, price: i.price, qty: Math.max(1, Math.min(10, i.qty)) }))
    const order = {
      code: makeOrderCode(),
      uid: u.uid,
      customer,
      items: lines,
      ...totals(lines),
      status: 'requested',
      history: [{ status: 'requested', at: Date.now(), by: 'customer' }],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
    // The onOrderCreated function re-prices the order from Firestore and sends the WhatsApp alert.
    const ref = await addDoc(collection(db, 'orders'), order)
    return { ...order, id: ref.id, createdAt: Date.now() }
  },
  subscribeOrders(cb, { scope = 'mine' } = {}) {
    let unsub = () => {}
    const stop = onAuthStateChanged(auth, async (u) => {
      unsub()
      if (!u) return cb([])
      let q
      if (scope === 'mine') q = query(collection(db, 'orders'), where('uid', '==', u.uid), orderBy('createdAt', 'desc'))
      else {
        const role = (await u.getIdTokenResult()).claims.role
        q = role === 'packer'
          ? query(collection(db, 'orders'), where('status', 'in', ['confirmed', 'packing', 'packed', 'dispatched']), orderBy('createdAt', 'desc'))
          : query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      }
      unsub = onSnapshot(q, (s) => cb(s.docs.map(withId)), (e) => (console.warn(e), cb([])))
    })
    return () => (unsub(), stop())
  },
  updateOrderStatus: (id, status, note = '', tracking = null) => call('setOrderStatus')({ id, status, note, tracking }),
  trackOrder: (code, phone) => call('trackOrder')({ code, phone }),

  // ── muhurtham calendar ──
  subscribeMuhurtham(cb, { all = false } = {}) {
    const q = all ? query(collection(db, 'muhurtham'), orderBy('date')) : query(collection(db, 'muhurtham'), where('published', '==', true), orderBy('date'))
    return onSnapshot(q, (s) => cb(s.docs.map(withId)), () => cb([]))
  },
  async saveMuhurtham({ id, ...d }) {
    if (id) await setDoc(doc(db, 'muhurtham', id), { ...d, updatedAt: serverTimestamp() }, { merge: true })
    else await addDoc(collection(db, 'muhurtham'), { ...d, updatedAt: serverTimestamp() })
  },
  deleteMuhurtham: (id) => deleteDoc(doc(db, 'muhurtham', id)),

  // ── team ──
  subscribeUsers(cb) {
    return onSnapshot(query(collection(db, 'users'), orderBy('createdAt', 'desc')), (s) => cb(s.docs.map((d) => ({ uid: d.id, ...d.data() }))), () => cb([]))
  },
  setUserRole: (email, role) => call('setUserRole')({ email, role }),

  // ── settings ──
  subscribeSettings(cb) {
    return onSnapshot(doc(db, 'settings', 'store'), (s) => cb(s.data() || {}), () => cb({}))
  },
  saveSettings: (s) => setDoc(doc(db, 'settings', 'store'), s, { merge: true }),
}
