// ─────────────────────────────────────────────────────────────
// DEMO BACKEND — runs entirely in this browser (localStorage).
// Same API as backend.firebase.js so every screen works before
// Firebase is configured. Open the dashboard in a second tab and
// orders placed in the first tab arrive live (storage events).
// Not secure — for previewing the experience only.
// ─────────────────────────────────────────────────────────────
import { seedProducts } from '../data/products.js'
import { nextStatuses, visibleTo, can } from '../data/roles.js'
import { makeOrderCode, totals } from './orderUtils.js'

const K = { users: 'leaf.demo.users', session: 'leaf.demo.session', products: 'leaf.demo.products', orders: 'leaf.demo.orders', cal: 'leaf.demo.muhurtham', settings: 'leaf.demo.settings' }
export const DEMO_PASSWORD = 'leaf1234'
export const demoAccounts = [
  { email: 'owner@leaf.demo', role: 'owner', name: 'Leaf Owner' },
  { email: 'admin@leaf.demo', role: 'admin', name: 'Front Desk Admin' },
  { email: 'packer@leaf.demo', role: 'packer', name: 'Packing Station' },
  { email: 'user@leaf.demo', role: 'user', name: 'Demo Customer' },
]

const read = (k, fallback) => {
  try {
    const v = localStorage.getItem(k)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
const write = (k, v) => {
  localStorage.setItem(k, JSON.stringify(v))
  emit(k)
}

// Sample Muhurtham dates for the demo only — Leaf supplies the real list.
function sampleDates() {
  const out = []
  // Placeholder 2027 dates — NOT a verified Panchangam list.
  const picks = [[1, 6], [1, 13], [1, 21], [2, 3], [2, 11], [2, 19], [2, 26], [3, 5], [3, 16]]
  picks.forEach(([m, d], i) => {
    out.push({
      id: `sample-${i}`,
      date: `2027-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      label: i % 2 === 0 ? 'Valarpirai Muhurtham' : 'Shubha Muhurtham',
      note: 'Morning auspicious window',
      status: i === 2 ? 'peak' : i === 4 ? 'booked' : '',
      published: true,
    })
  })
  return out
}

function ensureSeed() {
  if (!localStorage.getItem(K.users)) {
    write(K.users, demoAccounts.map((a, i) => ({ uid: `demo-${a.role}`, ...a, phone: a.role === 'user' ? '9876543210' : '', password: DEMO_PASSWORD, createdAt: Date.now() - i * 1e7 })))
  }
  if (!localStorage.getItem(K.products)) write(K.products, seedProducts.map((p) => ({ ...p, active: true, image: '' })))
  if (!localStorage.getItem(K.orders)) {
    const now = Date.now()
    write(K.orders, [
      {
        id: 'o-demo-1',
        code: 'LEAF-26A1',
        uid: 'demo-user',
        customer: {
          name: 'Demo Customer',
          phone: '9876543210',
          email: 'user@leaf.demo',
          address: '14 KK Nagar Main Road, Near Anna Bus Stand',
          city: 'Madurai',
          pincode: '625020',
          notes: 'Evening delivery preferred',
        },
        items: [
          { id: 'botanical-hair-spa-mask', name: 'Botanical Hair Spa Mask', size: '200 g', price: 650, qty: 1 },
          { id: 'cold-pressed-hair-oil', name: 'Cold-Pressed Hair Oil', size: '100 ml', price: 420, qty: 1 },
        ],
        subtotal: 1070,
        count: 2,
        status: 'dispatched',
        tracking: {
          courier: 'ST Courier Madurai',
          trackingId: 'ST-MDU-84920',
          trackingUrl: '',
        },
        history: [
          { status: 'requested', at: now - 1000 * 60 * 60 * 36, by: 'customer' },
          { status: 'confirmed', at: now - 1000 * 60 * 60 * 30, by: 'owner:Leaf Owner', note: 'Confirmed via WhatsApp' },
          { status: 'packing', at: now - 1000 * 60 * 60 * 18, by: 'packer:Packing Station' },
          { status: 'packed', at: now - 1000 * 60 * 60 * 16, by: 'packer:Packing Station' },
          { status: 'dispatched', at: now - 1000 * 60 * 60 * 5, by: 'owner:Leaf Owner', note: 'Dispatched via ST Courier Madurai (ST-MDU-84920)' },
        ],
        whatsapp: { status: 'demo', note: 'Demo mode — in production the WhatsApp bot alerts Leaf instantly.' },
        createdAt: now - 1000 * 60 * 60 * 36,
        updatedAt: now - 1000 * 60 * 60 * 5,
      },
      {
        id: 'o-demo-2',
        code: 'LEAF-26B4',
        uid: 'demo-user',
        customer: {
          name: 'Demo Customer',
          phone: '9876543210',
          email: 'user@leaf.demo',
          address: '14 KK Nagar Main Road, Near Anna Bus Stand',
          city: 'Madurai',
          pincode: '625020',
          notes: '',
        },
        items: [
          { id: 'bridal-glow-kit', name: 'Bridal Glow Prep Kit', size: '4-piece kit', price: 1850, qty: 1 },
        ],
        subtotal: 1850,
        count: 1,
        status: 'requested',
        tracking: null,
        history: [{ status: 'requested', at: now - 1000 * 60 * 45, by: 'customer' }],
        whatsapp: { status: 'demo', note: 'Demo mode — in production the WhatsApp bot alerts Leaf instantly.' },
        createdAt: now - 1000 * 60 * 45,
        updatedAt: now - 1000 * 60 * 45,
      },
    ])
  }
  if (!localStorage.getItem(K.cal)) write(K.cal, sampleDates())
  if (!localStorage.getItem(K.settings)) {
    write(K.settings, {
      whatsappNumber: '',
      notice: '',
      announcements: [
        {
          id: 'ann-seasonal',
          text: 'Bridal & Muhurtham consultations are now open for the upcoming season.',
          ctaLabel: 'View Muhurtham dates',
          ctaTo: '/muhurtham',
          tone: 'gold',
          active: true,
          createdAt: Date.now(),
        },
      ],
    })
  }
}

// ── tiny pub/sub (same tab + cross-tab) ─────────────────────
const subs = new Map()
function emit(k) {
  ;(subs.get(k) || []).forEach((fn) => fn())
}
function on(k, fn) {
  if (!subs.has(k)) subs.set(k, new Set())
  subs.get(k).add(fn)
  const storage = (e) => e.key === k && fn()
  window.addEventListener('storage', storage)
  return () => {
    subs.get(k).delete(fn)
    window.removeEventListener('storage', storage)
  }
}

const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms))
const fail = (msg) => {
  throw new Error(msg)
}
const publicUser = (u) => u && { uid: u.uid, email: u.email, name: u.name, phone: u.phone, role: u.role }
const currentUser = () => {
  const uid = read(K.session, null)
  return publicUser(read(K.users, []).find((u) => u.uid === uid))
}

export const demoBackend = {
  mode: 'demo',
  init: ensureSeed,

  // ── auth ──
  onAuthChange(cb) {
    ensureSeed()
    cb(currentUser())
    const a = on(K.session, () => cb(currentUser()))
    const b = on(K.users, () => cb(currentUser()))
    return () => (a(), b())
  },
  async signIn(email, password) {
    await delay()
    const u = read(K.users, []).find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
    if (!u || u.password !== password) fail('That email and password don’t match an account.')
    write(K.session, u.uid)
    return publicUser(u)
  },
  async signUp({ name, email, phone, password }) {
    await delay()
    const users = read(K.users, [])
    if (users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) fail('An account with this email already exists.')
    if (password.length < 6) fail('Use at least 6 characters for your password.')
    const u = { uid: `u-${Date.now().toString(36)}`, name, email: email.trim(), phone, password, role: 'user', createdAt: Date.now() }
    write(K.users, [...users, u])
    write(K.session, u.uid)
    return publicUser(u)
  },
  async signOut() {
    write(K.session, null)
  },
  async resetPassword() {
    await delay()
    return `Demo mode: the password for every demo account is “${DEMO_PASSWORD}”.`
  },
  async updateProfile(patch) {
    const me = currentUser() || fail('Please sign in.')
    write(K.users, read(K.users, []).map((u) => (u.uid === me.uid ? { ...u, name: patch.name ?? u.name, phone: patch.phone ?? u.phone } : u)))
  },

  // ── products ──
  subscribeProducts(cb, { includeHidden = false } = {}) {
    ensureSeed()
    const push = () => cb(read(K.products, []).filter((p) => includeHidden || p.active).sort((a, b) => a.order - b.order))
    push()
    return on(K.products, push)
  },
  async saveProduct(p) {
    const me = currentUser()
    if (!can.manageProducts(me?.role)) fail('Only the Owner or an Admin can edit products.')
    const list = read(K.products, [])
    const exists = list.some((x) => x.id === p.id)
    if (!exists && me.role !== 'owner') fail('Only the Owner can add products.')
    write(K.products, exists ? list.map((x) => (x.id === p.id ? { ...x, ...p } : x)) : [...list, { order: list.length + 1, active: true, ...p }])
  },
  async deleteProduct(id) {
    if (!can.deleteProducts(currentUser()?.role)) fail('Only the Owner can remove products.')
    write(K.products, read(K.products, []).filter((x) => x.id !== id))
  },
  async seedCatalogue() {
    write(K.products, seedProducts.map((p) => ({ ...p, active: true, image: '' })))
  },

  // ── orders ──
  async createOrder({ customer, items }) {
    await delay(500)
    const me = currentUser() || fail('Please sign in to send an order request.')
    const products = read(K.products, [])
    const lines = items.map((i) => {
      const p = products.find((x) => x.id === i.id && x.active) || fail(`“${i.name}” is no longer available.`)
      return { id: p.id, name: p.name, size: p.size, price: p.price, qty: Math.max(1, Math.min(10, i.qty)) }
    })
    const now = Date.now()
    const order = {
      id: `o-${now.toString(36)}`,
      code: makeOrderCode(),
      uid: me.uid,
      customer,
      items: lines,
      ...totals(lines),
      status: 'requested',
      history: [{ status: 'requested', at: now, by: 'customer' }],
      whatsapp: { status: 'demo', note: 'Demo mode — in production the WhatsApp bot alerts Leaf instantly.' },
      createdAt: now,
      updatedAt: now,
    }
    write(K.orders, [order, ...read(K.orders, [])])
    return order
  },
  subscribeOrders(cb, { scope = 'mine' } = {}) {
    const push = () => {
      const me = currentUser()
      if (!me) return cb([])
      const all = read(K.orders, [])
      cb(scope === 'mine' ? all.filter((o) => o.uid === me.uid) : all.filter((o) => visibleTo(me.role, o)))
    }
    push()
    const a = on(K.orders, push)
    const b = on(K.session, push)
    return () => (a(), b())
  },
  async updateOrderStatus(id, status, note = '', tracking = null) {
    const me = currentUser() || fail('Please sign in.')
    const orders = read(K.orders, [])
    const o = orders.find((x) => x.id === id) || fail('Order not found.')
    if (me.role === 'user' && o.uid !== me.uid) fail('Not your order.')
    const sameStatusTrackingOnly = Boolean(tracking) && status === o.status && ['owner', 'admin', 'packer'].includes(me.role)
    if (!sameStatusTrackingOnly && !nextStatuses(me.role, o.status).includes(status)) {
      fail(`A ${me.role} can’t move an order from ${o.status} to ${status}.`)
    }
    // stock: reserve on confirm, release on cancel-after-confirm
    if (!sameStatusTrackingOnly && (status === 'confirmed' || (status === 'cancelled' && o.status !== 'requested'))) {
      const dir = status === 'confirmed' ? -1 : 1
      write(K.products, read(K.products, []).map((p) => {
        const line = o.items.find((i) => i.id === p.id)
        return line ? { ...p, stock: Math.max(0, (p.stock || 0) + dir * line.qty) } : p
      }))
    }
    const now = Date.now()
    const cleanTracking = tracking
      ? {
          courier: String(tracking.courier || '').trim(),
          trackingId: String(tracking.trackingId || '').trim(),
          trackingUrl: String(tracking.trackingUrl || '').trim(),
        }
      : o.tracking || null
    const mergedTracking = cleanTracking && (cleanTracking.courier || cleanTracking.trackingId || cleanTracking.trackingUrl) ? cleanTracking : null
    const histNote =
      note ||
      (sameStatusTrackingOnly && mergedTracking
        ? `Tracking updated: ${[mergedTracking.courier, mergedTracking.trackingId].filter(Boolean).join(' · ')}`
        : '')
    write(
      K.orders,
      orders.map((x) =>
        x.id === id
          ? {
              ...x,
              status,
              tracking: mergedTracking,
              updatedAt: now,
              history: [...x.history, { status, at: now, by: `${me.role}:${me.name}`, note: histNote }],
            }
          : x,
      ),
    )
  },
  async trackOrder(code, phone) {
    await delay(300)
    const o = read(K.orders, []).find((x) => x.code.toUpperCase() === code.trim().toUpperCase())
    if (!o || o.customer.phone.replace(/\D/g, '').slice(-10) !== phone.replace(/\D/g, '').slice(-10)) fail('No order matches that code and phone number.')
    return { code: o.code, status: o.status, tracking: o.tracking || null, history: o.history, items: o.items, subtotal: o.subtotal, createdAt: o.createdAt }
  },

  // ── muhurtham calendar ──
  subscribeMuhurtham(cb, { all = false } = {}) {
    ensureSeed()
    const push = () => cb(read(K.cal, []).filter((d) => all || d.published).sort((a, b) => a.date.localeCompare(b.date)))
    push()
    return on(K.cal, push)
  },
  async saveMuhurtham(d) {
    if (!can.manageCalendar(currentUser()?.role)) fail('Only the Owner or an Admin can edit the calendar.')
    const list = read(K.cal, [])
    const id = d.id || `d-${Date.now().toString(36)}`
    write(K.cal, list.some((x) => x.id === id) ? list.map((x) => (x.id === id ? { ...x, ...d } : x)) : [...list, { ...d, id }])
  },
  async deleteMuhurtham(id) {
    if (!can.manageCalendar(currentUser()?.role)) fail('Only the Owner or an Admin can edit the calendar.')
    write(K.cal, read(K.cal, []).filter((x) => x.id !== id))
  },

  // ── team ──
  subscribeUsers(cb) {
    const push = () => cb(read(K.users, []).map(publicUser))
    push()
    return on(K.users, push)
  },
  async setUserRole(email, role) {
    await delay()
    const me = currentUser()
    const users = read(K.users, [])
    const target = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || fail('No account with that email. Ask them to create a customer account first.')
    if (target.uid === me?.uid) fail('You can’t change your own role.')
    if (!can.assignable(me?.role).includes(role)) fail(`A ${me?.role} can’t assign the ${role} role.`)
    if (me.role === 'admin' && !['user', 'packer'].includes(target.role)) fail('Admins can only manage Packers and customers.')
    write(K.users, users.map((u) => (u.uid === target.uid ? { ...u, role } : u)))
  },

  // ── settings ──
  subscribeSettings(cb) {
    ensureSeed()
    const push = () => cb(read(K.settings, {}))
    push()
    return on(K.settings, push)
  },
  async saveSettings(s) {
    if (!can.settings(currentUser()?.role)) fail('Only the Owner can change settings.')
    write(K.settings, { ...read(K.settings, {}), ...s })
  },

  async resetDemo() {
    Object.values(K).forEach((k) => localStorage.removeItem(k))
    ensureSeed()
    Object.values(K).forEach(emit)
  },
}
