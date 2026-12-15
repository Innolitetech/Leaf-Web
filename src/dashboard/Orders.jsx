import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import OrderTimeline from '../components/OrderTimeline.jsx'
import { Spinner, StatusPill } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { nextStatuses, statusInfo, STATUSES } from '../data/roles.js'
import { backend } from '../lib/backend.js'
import { fmtDate, normalisePhone } from '../lib/orderUtils.js'
import { useAuth, useToast } from '../lib/store.jsx'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

const ACTION_LABEL = {
  confirmed: 'Confirm order',
  packing: 'Start packing',
  packed: 'Mark packed',
  dispatched: 'Mark dispatched',
  delivered: 'Mark delivered',
  cancelled: 'Cancel order',
  requested: 'Back to requested',
}

function OrderDrawer({ order, role, onClose }) {
  const toast = useToast()
  const [busy, setBusy] = useState(null)
  const [note, setNote] = useState('')
  useScrollLock(true)
  const showMoney = role !== 'packer'
  const actions = nextStatuses(role, order.status)

  const move = async (status) => {
    if (status === 'cancelled' && !confirm(`Cancel ${order.code}?`)) return
    setBusy(status)
    try {
      await backend.updateOrderStatus(order.id, status, note)
      toast(`${order.code} → ${statusInfo[status].label}`)
      setNote('')
    } catch (e) {
      toast(e.message, 'error')
    }
    setBusy(null)
  }
  const waCustomer = `https://wa.me/${normalisePhone(order.customer.phone)}?text=${encodeURIComponent(
    `Hello ${order.customer.name.split(' ')[0]}, this is Leaf Professional Salon & Spa. Your order ${order.code} is now: ${statusInfo[order.status].label}. ${statusInfo[order.status].hint}`,
  )}`

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label={`Order ${order.code}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer__panel" data-lenis-prevent>
        <header className="drawer__head">
          <div>
            <small>Order</small>
            <h2>{order.code}</h2>
          </div>
          <StatusPill status={order.status} />
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close">×</button>
        </header>

        <OrderTimeline status={order.status} history={order.history} />

        <section className="slip" id="packing-slip">
          <div className="slip__brand"><img src="/leaf-logo.svg" alt="Leaf" width="120" /> <span>Packing slip · {order.code}</span></div>
          <div className="drawer__grid">
            <div>
              <h3>Customer</h3>
              <p><strong>{order.customer.name}</strong><br />{order.customer.phone}{order.customer.email ? <><br />{order.customer.email}</> : null}</p>
            </div>
            <div>
              <h3>Deliver to</h3>
              <p>{order.customer.address}<br />{order.customer.city} {order.customer.pincode}</p>
            </div>
          </div>
          {order.customer.notes && <p className="drawer__notes">“{order.customer.notes}”</p>}
          <table className="items-table">
            <thead><tr><th>Item</th><th>Qty</th>{showMoney && <th>Amount</th>}<th className="slip__check">✓</th></tr></thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}<small>{i.size}</small></td>
                  <td>{i.qty}</td>
                  {showMoney && <td>{inr(i.price * i.qty)}</td>}
                  <td className="slip__check">☐</td>
                </tr>
              ))}
            </tbody>
            {showMoney && <tfoot><tr><td>Total</td><td>{order.count}</td><td>{inr(order.subtotal)}</td><td /></tr></tfoot>}
          </table>
        </section>

        {order.whatsapp && role !== 'packer' && (
          <p className="muted drawer__wa">WhatsApp bot: {order.whatsapp.status === 'sent' ? 'Leaf alerted ✓' : order.whatsapp.status === 'failed' ? `failed — ${order.whatsapp.error || 'check function logs'}` : order.whatsapp.note || order.whatsapp.status}</p>
        )}

        {actions.length > 0 && (
          <div className="drawer__actions">
            <label className="field">
              <span className="field__label">Note (optional, kept in history)</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={role === 'packer' ? 'e.g. courier & tracking number' : 'e.g. delivery on Friday, paid by UPI'} />
            </label>
            <div className="btn-row">
              {actions.map((s) => (
                <button type="button" key={s} className={`btn ${s === 'cancelled' ? 'btn--danger' : 'btn--emerald'}`} disabled={Boolean(busy)} onClick={() => move(s)}>
                  {busy === s ? 'Saving…' : ACTION_LABEL[s]}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="btn-row drawer__foot">
          {role !== 'packer' && <a className="btn btn--whatsapp btn--sm" href={waCustomer} target="_blank" rel="noreferrer">Message customer on WhatsApp ↗</a>}
          <button type="button" className="btn btn--outline btn--sm" onClick={() => window.print()}>Print packing slip</button>
        </div>

        <details className="drawer__history">
          <summary>History</summary>
          <ul>
            {order.history.map((h, i) => (
              <li key={i}><strong>{statusInfo[h.status]?.label}</strong> · {fmtDate(h.at)} · {h.by}{h.note ? ` — ${h.note}` : ''}</li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  )
}

export default function Orders({ orders }) {
  const { user } = useAuth()
  const role = user.role
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(role === 'packer' ? 'confirmed' : 'requested')
  const [q, setQ] = useState('')
  const tabs = role === 'packer' ? ['confirmed', 'packing', 'packed', 'dispatched'] : ['all', ...STATUSES]

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (orders || []).filter((o) => (tab === 'all' || o.status === tab) && (!s || o.code.toLowerCase().includes(s) || o.customer.name.toLowerCase().includes(s) || o.customer.phone.includes(s)))
  }, [orders, tab, q])

  const openId = params.get('open')
  const open = orders?.find((o) => o.id === openId)
  if (!orders) return <div className="page-loading"><Spinner /></div>
  const count = (s) => (s === 'all' ? orders.length : orders.filter((o) => o.status === s).length)

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <h1>{role === 'packer' ? 'Packing station' : 'Orders'}</h1>
        <input className="dash-search" placeholder="Search code, name or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
      </div>
      <div className="dash-tabs" role="tablist">
        {tabs.map((t) => (
          <button type="button" key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>
            {t === 'all' ? 'All' : statusInfo[t].label} <span>{count(t)}</span>
          </button>
        ))}
      </div>
      <div className="dash-card dash-card--flush">
        {list.length === 0 ? (
          <p className="muted dash-empty">No orders here.</p>
        ) : (
          <table className="orders-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Items</th>{role !== 'packer' && <th>Total</th>}<th>Placed</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} onClick={() => setParams({ open: o.id })} className={o.status === 'requested' ? 'is-new' : ''}>
                  <td><strong>{o.code}</strong></td>
                  <td>{o.customer.name}<small>{o.customer.phone}</small></td>
                  <td>{o.count}</td>
                  {role !== 'packer' && <td>{inr(o.subtotal)}</td>}
                  <td>{fmtDate(o.createdAt)}</td>
                  <td><StatusPill status={o.status} /></td>
                  <td><button type="button" className="link-btn" onClick={(e) => (e.stopPropagation(), setParams({ open: o.id }))}>Open</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {open && <OrderDrawer order={open} role={role} onClose={() => setParams({})} />}
    </div>
  )
}
