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
  const now = new Date()
  const picks = [[0, 6], [0, 13], [0, 21], [1, 3], [1, 11], [1, 19], [1, 26], [2, 5], [2, 16]]
  picks.forEach(([m, d], i) => {
    const dt = new Date(now.getFullYear(), now.getMonth() + m, d)
    out.push({
      id: `sample-${i}`,
      date: dt.toISOString().slice(0, 10),
      label: i % 2 === 0 ? 'Valarpirai Muhurtham' : 'Shubha Muhurtham',
      note: 'Morning auspicious window',
      published: true,
    })
  })
  return out
}

function ensureSeed() {
  if (!localStorage.getItem(K.users)) {
    write(K.users, demoAccounts.map((a, i) => ({ uid: `demo-${a.role}`, ...a, phone: '', password: DEMO_PASSWORD, createdAt: Date.now() - i * 1e7 })))
  }
  if (!localStorage.getItem(K.products)) write(K.products, seedProducts.map((p) => ({ ...p, active: true, image: '' })))
  if (!localStorage.getItem(K.orders)) write(K.orders, [])
  if (!localStorage.getItem(K.cal)) write(K.cal, sampleDates())
  if (!localStorage.getItem(K.settings)) write(K.settings, { whatsappNumber: '', notice: '' })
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
  async updateOrderStatus(id, status, note = '') {
    const me = currentUser() || fail('Please sign in.')
    const orders = read(K.orders, [])
    const o = orders.find((x) => x.id === id) || fail('Order not found.')
    if (me.role === 'user' && o.uid !== me.uid) fail('Not your order.')
    if (!nextStatuses(me.role, o.status).includes(status)) fail(`A ${me.role} can’t move an order from ${o.status} to ${status}.`)
    // stock: reserve on confirm, release on cancel-after-confirm
    if (status === 'confirmed' || (status === 'cancelled' && o.status !== 'requested')) {
      const dir = status === 'confirmed' ? -1 : 1
      write(K.products, read(K.products, []).map((p) => {
        const line = o.items.find((i) => i.id === p.id)
        return line ? { ...p, stock: Math.max(0, (p.stock || 0) + dir * line.qty) } : p
      }))
    }
    const now = Date.now()
    write(K.orders, orders.map((x) => (x.id === id ? { ...x, status, updatedAt: now, history: [...x.history, { status, at: now, by: `${me.role}:${me.name}`, note }] } : x)))
  },
  async trackOrder(code, phone) {
    await delay(400)
    const o = read(K.orders, []).find((x) => x.code.toUpperCase() === code.trim().toUpperCase())
    if (!o || o.customer.phone.replace(/\D/g, '').slice(-10) !== phone.replace(/\D/g, '').slice(-10)) fail('No order matches that code and phone number.')
    return { code: o.code, status: o.status, history: o.history, items: o.items, subtotal: o.subtotal, createdAt: o.createdAt }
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
