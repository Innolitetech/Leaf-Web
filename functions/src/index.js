// ─────────────────────────────────────────────────────────────
// Leaf — Cloud Functions (2nd gen, region asia-south1 / Mumbai)
//
//  onOrderCreated   re-prices a new order from Firestore and alerts Leaf on WhatsApp
//  setOrderStatus   callable — role-checked status change + stock + customer update
//  trackOrder       callable — public order lookup by code + phone
//  setUserRole      callable — Owner/Admin assign staff roles (custom claim + users doc)
//  onUserCreated    promotes OWNER_EMAILS (verified emails only) to Owner on first sign-up
//  whatsappWebhook  HTTPS   — Meta webhook: staff reply CONFIRM/CANCEL, anyone STATUS
// ─────────────────────────────────────────────────────────────
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { setGlobalOptions, logger } from 'firebase-functions/v2'
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https'
import { defineSecret, defineString } from 'firebase-functions/params'
import { nextStatuses, assignable, STAFF, STATUS_COPY } from './roles.js'
import { send, sendText, validSignature, orderText, normalisePhone, inr } from './whatsapp.js'

initializeApp()
const db = getFirestore()
setGlobalOptions({ region: 'asia-south1', maxInstances: 10 })

// ── configuration ── secrets: `firebase functions:secrets:set NAME`; strings: functions/.env
const WHATSAPP_TOKEN = defineSecret('WHATSAPP_TOKEN')
const WHATSAPP_APP_SECRET = defineSecret('WHATSAPP_APP_SECRET')
const WHATSAPP_VERIFY_TOKEN = defineSecret('WHATSAPP_VERIFY_TOKEN')
const WHATSAPP_PHONE_NUMBER_ID = defineString('WHATSAPP_PHONE_NUMBER_ID', { default: '' })
const OWNER_WHATSAPP = defineString('OWNER_WHATSAPP', { default: '' })
const ORDER_TEMPLATE = defineString('WHATSAPP_ORDER_TEMPLATE', { default: '' })
const STATUS_TEMPLATE = defineString('WHATSAPP_STATUS_TEMPLATE', { default: '' })
const TEMPLATE_LANG = defineString('WHATSAPP_TEMPLATE_LANG', { default: 'en' })
const SITE_URL = defineString('SITE_URL', { default: 'https://leaf-web-lime.vercel.app' })
// Comma-separated emails that become Owner automatically when they first sign up (verified email required).
const OWNER_EMAILS = defineString('OWNER_EMAILS', { default: '' })

const waConfig = () => ({
  token: WHATSAPP_TOKEN.value(),
  phoneNumberId: WHATSAPP_PHONE_NUMBER_ID.value(),
  templateLang: TEMPLATE_LANG.value(),
})

/** Leaf's alert number: Owner setting in the dashboard first, then OWNER_WHATSAPP. */
async function ownerNumber() {
  const s = (await db.doc('settings/store').get()).data() || {}
  return normalisePhone(s.whatsappNumber || OWNER_WHATSAPP.value())
}

async function roleOf(uid) {
  if (!uid) return null
  const u = await getAuth().getUser(uid)
  return u.customClaims?.role || 'user'
}

// ─────────────────────────────────────────────────────────────
// Order created → re-price from the catalogue, then alert Leaf
// ─────────────────────────────────────────────────────────────
export const onOrderCreated = onDocumentCreated(
  { document: 'orders/{orderId}', secrets: [WHATSAPP_TOKEN] },
  async (event) => {
    const ref = event.data.ref
    const order = event.data.data()
    const issues = []

    // Prices sent by the browser are never trusted.
    const items = []
    for (const line of order.items || []) {
      const snap = await db.doc(`products/${line.id}`).get()
      const p = snap.data()
      if (!p || p.active === false) {
        issues.push(`${line.name || line.id} is no longer available`)
        continue
      }
      const qty = Math.max(1, Math.min(10, Number(line.qty) || 1))
      if ((p.stock ?? 0) < qty) issues.push(`${p.name}: only ${p.stock ?? 0} in stock`)
      items.push({ id: snap.id, name: p.name, size: p.size || '', price: Number(p.price) || 0, qty })
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
    const count = items.reduce((s, i) => s + i.qty, 0)
    const priced = { ...order, items, subtotal, count, issues }

    let whatsapp
    try {
      const to = await ownerNumber()
      if (!to) throw new Error('No Leaf WhatsApp number set (Dashboard → Settings, or OWNER_WHATSAPP).')
      const dashboardUrl = `${SITE_URL.value()}/dashboard/orders?open=${ref.id}`
      const id = await send(waConfig(), to, {
        template: ORDER_TEMPLATE.value(),
        // Suggested template body: "New order {{1}} from {{2}} ({{3}}) — {{4}} items, {{5}}. {{6}}"
        params: [order.code, order.customer?.name, order.customer?.phone, count, inr(subtotal), dashboardUrl],
        text: orderText(priced, dashboardUrl),
      })
      whatsapp = { status: 'sent', messageId: id, at: Date.now() }
    } catch (e) {
      logger.error('WhatsApp order alert failed', { code: order.code, error: e.message })
      whatsapp = { status: 'failed', error: e.message, at: Date.now() }
    }

    await ref.update({ items, subtotal, count, issues, whatsapp, updatedAt: FieldValue.serverTimestamp() })
  },
)

// ─────────────────────────────────────────────────────────────
// Status changes (dashboard, customer cancel, WhatsApp replies)
// ─────────────────────────────────────────────────────────────
async function applyStatus({ orderId, status, note = '', tracking = null, actor }) {
  const ref = db.doc(`orders/${orderId}`)
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists) throw new HttpsError('not-found', 'Order not found.')
    const o = snap.data()
    if (actor.role === 'user' && o.uid !== actor.uid) throw new HttpsError('permission-denied', 'Not your order.')
    const trackingOnly = Boolean(tracking) && status === o.status && STAFF.includes(actor.role)
    if (!trackingOnly && !nextStatuses(actor.role, o.status).includes(status)) {
      throw new HttpsError('failed-precondition', `A ${actor.role} can’t move an order from ${o.status} to ${status}.`)
    }

    // Stock: reserved when the order leaves "requested", released if it is later cancelled.
    const reserve = !trackingOnly && status !== 'cancelled' && !o.stockReserved
    const release = !trackingOnly && status === 'cancelled' && o.stockReserved
    let stockReserved = o.stockReserved || false
    if (reserve || release) {
      const refs = o.items.map((i) => db.doc(`products/${i.id}`))
      const snaps = refs.length ? await tx.getAll(...refs) : []
      snaps.forEach((ps, idx) => {
        if (!ps.exists) return
        const line = o.items[idx]
        const stock = ps.data().stock ?? 0
        if (reserve && stock < line.qty) throw new HttpsError('failed-precondition', `Not enough stock for ${line.name} (${stock} left).`)
        tx.update(ps.ref, { stock: stock + (reserve ? -line.qty : line.qty) })
      })
      stockReserved = reserve
    }

    const patch = {
      status,
      stockReserved,
      updatedAt: FieldValue.serverTimestamp(),
      history: FieldValue.arrayUnion({ status, at: Date.now(), by: `${actor.role}:${actor.name || ''}`, note: String(note).slice(0, 300) }),
    }
    if (tracking && STAFF.includes(actor.role)) {
      const courier = String(tracking.courier || '').trim().slice(0, 120)
      const trackingId = String(tracking.trackingId || '').trim().slice(0, 120)
      const trackingUrl = String(tracking.trackingUrl || '').trim().slice(0, 300)
      patch.tracking = courier || trackingId || trackingUrl ? { courier, trackingId, trackingUrl } : null
    }
    tx.update(ref, patch)
    return { ...o, status }
  })

  // Tell the customer (best effort — never blocks the status change).
  try {
    const to = result.customer?.phone
    if (to) {
      await send(waConfig(), to, {
        template: STATUS_TEMPLATE.value(),
        // Suggested template body: "Hi {{1}}, your Leaf order {{2}} is {{3}}."
        params: [result.customer.name, result.code, STATUS_COPY[status]],
        text: `🌿 Hi ${result.customer.name}, your Leaf order ${result.code} is ${STATUS_COPY[status]}.${note ? `\n\nNote from Leaf: ${note}` : ''}`,
      })
    }
  } catch (e) {
    logger.warn('Customer WhatsApp update failed', { code: result.code, error: e.message })
  }
  return result
}

export const setOrderStatus = onCall({ secrets: [WHATSAPP_TOKEN] }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in.')
  const { id, status, note, tracking } = req.data || {}
  if (!id || !status) throw new HttpsError('invalid-argument', 'Order and status are required.')
  const role = req.auth.token.role || 'user'
  await applyStatus({ orderId: id, status, note, tracking, actor: { uid: req.auth.uid, role, name: req.auth.token.name || req.auth.token.email } })
  return { ok: true }
})

// ─────────────────────────────────────────────────────────────
// Public tracking — code + phone must both match
// ─────────────────────────────────────────────────────────────
export const trackOrder = onCall(async (req) => {
  const code = String(req.data?.code || '').trim().toUpperCase()
  const phone = String(req.data?.phone || '').replace(/\D/g, '').slice(-10)
  if (!code || phone.length !== 10) throw new HttpsError('invalid-argument', 'Enter your order code and 10-digit phone number.')
  const snap = await db.collection('orders').where('code', '==', code).limit(1).get()
  const o = snap.docs[0]?.data()
  if (!o || String(o.customer?.phone || '').replace(/\D/g, '').slice(-10) !== phone) {
    throw new HttpsError('not-found', 'No order matches that code and phone number.')
  }
  return {
    code: o.code,
    status: o.status,
    tracking: o.tracking || null,
    history: o.history,
    items: o.items,
    subtotal: o.subtotal,
    createdAt: o.createdAt?.toMillis?.() ?? null,
  }
})

// ─────────────────────────────────────────────────────────────
// Roles — custom claim (enforced by rules) mirrored to users/{uid}.role (shown in UI)
// ─────────────────────────────────────────────────────────────
export const setUserRole = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in.')
  const myRole = req.auth.token.role
  const email = String(req.data?.email || '').trim().toLowerCase()
  const role = String(req.data?.role || '')
  if (!assignable(myRole).includes(role)) throw new HttpsError('permission-denied', `A ${myRole || 'user'} can’t assign the ${role} role.`)

  let target
  try {
    target = await getAuth().getUserByEmail(email)
  } catch {
    throw new HttpsError('not-found', 'No account with that email. Ask them to create a customer account first.')
  }
  if (target.uid === req.auth.uid) throw new HttpsError('failed-precondition', 'You can’t change your own role.')
  const current = target.customClaims?.role || 'user'
  if (current === 'owner') throw new HttpsError('permission-denied', 'The Owner role can’t be changed here.')
  if (myRole === 'admin' && !['user', 'packer'].includes(current)) throw new HttpsError('permission-denied', 'Admins can only manage Packers and customers.')

  await getAuth().setCustomUserClaims(target.uid, { ...(target.customClaims || {}), role })
  await db.doc(`users/${target.uid}`).set({ role, email, roleUpdatedAt: FieldValue.serverTimestamp(), roleUpdatedBy: req.auth.uid }, { merge: true })
  return { ok: true }
})

// New profile → promote the configured owner email(s).
// The email must be verified (always true for Google sign-in), so nobody can claim
// the role by signing up with an owner's address and a password.
export const onUserCreated = onDocumentCreated('users/{uid}', async (event) => {
  const owners = OWNER_EMAILS.value().split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
  if (!owners.length) return
  const uid = event.params.uid
  const user = await getAuth().getUser(uid).catch(() => null)
  if (!user?.email || !user.emailVerified || !owners.includes(user.email.toLowerCase())) return
  if (user.customClaims?.role === 'owner') return
  await getAuth().setCustomUserClaims(uid, { ...(user.customClaims || {}), role: 'owner' })
  await db.doc(`users/${uid}`).set({ role: 'owner', roleUpdatedAt: FieldValue.serverTimestamp(), roleUpdatedBy: 'OWNER_EMAILS' }, { merge: true })
  logger.info(`Promoted ${user.email} to owner`)
})

// ─────────────────────────────────────────────────────────────
// WhatsApp webhook — the bot's two-way side
//   Staff (Owner/Admin/Packer, matched by the phone on their profile):
//     CONFIRM LEAF-XXXX · CANCEL LEAF-XXXX · PACKED LEAF-XXXX · DISPATCHED LEAF-XXXX · DELIVERED LEAF-XXXX
//   Anyone:  STATUS LEAF-XXXX  (customers only see orders placed with their own number)
// ─────────────────────────────────────────────────────────────
const COMMANDS = { CONFIRM: 'confirmed', CANCEL: 'cancelled', PACKING: 'packing', PACKED: 'packed', DISPATCHED: 'dispatched', DELIVERED: 'delivered' }
const HELP = 'Leaf order bot 🌿\nSend "STATUS LEAF-XXXX" to check an order.\nStaff: CONFIRM / CANCEL / PACKING / PACKED / DISPATCHED / DELIVERED followed by the order code.'

async function staffByPhone(from) {
  const snap = await db.collection('users').where('role', 'in', STAFF).get()
  const doc = snap.docs.find((d) => normalisePhone(d.data().phone) === from)
  return doc ? { uid: doc.id, ...doc.data() } : null
}

async function handleMessage(cfg, msg) {
  const from = normalisePhone(msg.from)
  const text = (msg.text?.body || msg.button?.text || '').trim()
  const m = text.toUpperCase().match(/^(STATUS|CONFIRM|CANCEL|PACKING|PACKED|DISPATCHED|DELIVERED)\s+(LEAF-[A-Z0-9]+)/)
  if (!m) return sendText(cfg, from, HELP)

  const [, cmd, code] = m
  const snap = await db.collection('orders').where('code', '==', code).limit(1).get()
  const orderDoc = snap.docs[0]
  const staff = await staffByPhone(from)

  if (cmd === 'STATUS') {
    const o = orderDoc?.data()
    const own = o && normalisePhone(o.customer?.phone) === from
    if (!o || (!own && !staff)) return sendText(cfg, from, `We couldn’t find ${code} for this number.`)
    return sendText(cfg, from, `Order ${o.code} is ${STATUS_COPY[o.status]}.\nTotal ${inr(o.subtotal)} · ${o.count} item(s).`)
  }

  if (!staff) return sendText(cfg, from, 'Only Leaf staff can change orders. Send "STATUS LEAF-XXXX" to check yours.')
  if (!orderDoc) return sendText(cfg, from, `No order ${code}.`)
  try {
    await applyStatus({ orderId: orderDoc.id, status: COMMANDS[cmd], note: 'via WhatsApp', actor: { uid: staff.uid, role: staff.role, name: staff.name } })
    return sendText(cfg, from, `✓ ${code} → ${COMMANDS[cmd]}. The customer has been notified.`)
  } catch (e) {
    return sendText(cfg, from, `✗ ${e.message}`)
  }
}

export const whatsappWebhook = onRequest(
  { secrets: [WHATSAPP_TOKEN, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN] },
  async (req, res) => {
    // 1. Meta's one-time verification handshake
    if (req.method === 'GET') {
      const ok = req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === WHATSAPP_VERIFY_TOKEN.value()
      return ok ? res.status(200).send(req.query['hub.challenge']) : res.sendStatus(403)
    }
    if (req.method !== 'POST') return res.sendStatus(405)

    // 2. Reject anything not signed by Meta with our app secret
    if (!validSignature(req.rawBody, req.get('x-hub-signature-256'), WHATSAPP_APP_SECRET.value())) {
      logger.warn('Rejected WhatsApp webhook with a bad signature')
      return res.sendStatus(401)
    }

    const cfg = waConfig()
    const messages = (req.body?.entry || []).flatMap((e) => (e.changes || []).flatMap((c) => c.value?.messages || []))
    for (const msg of messages) {
      try {
        await handleMessage(cfg, msg)
      } catch (e) {
        logger.error('WhatsApp message handling failed', { error: e.message })
      }
    }
    res.sendStatus(200)
  },
)
