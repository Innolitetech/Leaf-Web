// WhatsApp Cloud API (Meta) helpers.
// Docs: https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-messages
//
// Meta only delivers free-form text inside the 24-hour customer-service window
// (i.e. the recipient messaged the business number in the last 24 hours).
// Outside that window a pre-approved *template* is required — set the template
// names in functions/.env and the bot uses them automatically.
import crypto from 'node:crypto'

const GRAPH = 'https://graph.facebook.com/v21.0'

export const normalisePhone = (p = '') => {
  const d = String(p).replace(/\D/g, '')
  return d.length === 10 ? `91${d}` : d
}

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

async function post(cfg, body) {
  if (!cfg.token || !cfg.phoneNumberId) throw new Error('WhatsApp is not configured (WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID).')
  const res = await fetch(`${GRAPH}/${cfg.phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', ...body }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.error?.message || `WhatsApp API error ${res.status}`)
  return json?.messages?.[0]?.id || null
}

export const sendText = (cfg, to, text) =>
  post(cfg, { to: normalisePhone(to), type: 'text', text: { preview_url: false, body: text.slice(0, 4096) } })

/** Template message; `params` fill {{1}}, {{2}}… in the template body. */
export const sendTemplate = (cfg, to, name, params = []) =>
  post(cfg, {
    to: normalisePhone(to),
    type: 'template',
    template: {
      name,
      language: { code: cfg.templateLang || 'en' },
      components: params.length ? [{ type: 'body', parameters: params.map((p) => ({ type: 'text', text: String(p).slice(0, 1000) })) }] : [],
    },
  })

/** Uses the template when one is configured, otherwise plain text. */
export async function send(cfg, to, { template, params, text }) {
  if (template) return sendTemplate(cfg, to, template, params)
  return sendText(cfg, to, text)
}

/** Verifies Meta's X-Hub-Signature-256 header against the raw request body. */
export function validSignature(rawBody, header, appSecret) {
  if (!appSecret || !header || !rawBody) return false
  const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(String(header))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function orderText(order, dashboardUrl) {
  const c = order.customer || {}
  return [
    `🌿 New order request · ${order.code}`,
    '',
    ...order.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty} — ${inr(i.price * i.qty)}`),
    '',
    `Total: ${inr(order.subtotal)}`,
    order.issues?.length ? `⚠ ${order.issues.join('; ')}` : null,
    '',
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Deliver to: ${c.address}, ${c.city} ${c.pincode}`,
    c.notes ? `Notes: ${c.notes}` : null,
    '',
    `Reply "CONFIRM ${order.code}" or "CANCEL ${order.code}".`,
    dashboardUrl ? `Dashboard: ${dashboardUrl}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n')
}
