import { inr } from '../data/products.js'

export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

export function makeOrderCode() {
  const t = Date.now().toString(36).slice(-4).toUpperCase()
  const r = Math.random().toString(36).slice(2, 5).toUpperCase()
  return `LEAF-${t}${r}`
}

export const normalisePhone = (p = '') => {
  const d = String(p).replace(/\D/g, '')
  return d.length === 10 ? `91${d}` : d
}

export function totals(items) {
  const subtotal = items.reduce((s, i) => s + (i.price || 0) * i.qty, 0)
  const count = items.reduce((s, i) => s + i.qty, 0)
  return { subtotal, count }
}

/** The order summary that goes to Leaf on WhatsApp (bot message + wa.me fallback). */
export function orderMessage(order) {
  const lines = order.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty} — ${inr(i.price * i.qty)}`)
  const c = order.customer
  return [
    `🌿 New order request · ${order.code}`,
    '',
    ...lines,
    '',
    `Total: ${inr(order.subtotal)}`,
    '',
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Deliver to: ${c.address}, ${c.city} ${c.pincode}`,
    c.notes ? `Notes: ${c.notes}` : null,
    '',
    'Please confirm availability and delivery.',
  ]
    .filter((l) => l !== null)
    .join('\n')
}

export const waLink = (text, number = WHATSAPP_NUMBER) =>
  number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null

export const fmtDate = (ts) => {
  if (!ts) return '—'
  const d = typeof ts === 'number' ? new Date(ts) : ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
