import { useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import PortalShell from './PortalShell.jsx'
import OrderTimeline from '../components/OrderTimeline.jsx'
import { Eyebrow, Field, Spinner, StatusPill, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { statusInfo } from '../data/roles.js'
import { backend } from '../lib/backend.js'
import { fmtDate } from '../lib/orderUtils.js'
import { useAuth, useCart, useOrders, useToast } from '../lib/store.jsx'

function TrackingCard({ tracking }) {
  if (!tracking || (!tracking.courier && !tracking.trackingId && !tracking.trackingUrl)) return null
  return (
    <div className="tracking-card">
      <div>
        <small>Shipment tracking</small>
        <strong>
          {[tracking.courier, tracking.trackingId].filter(Boolean).join(' · ') || 'Tracking link ready'}
        </strong>
      </div>
      {tracking.trackingUrl && (
        <a className="btn btn--outline btn--sm" href={tracking.trackingUrl} target="_blank" rel="noreferrer">
          Open courier tracking ↗
        </a>
      )}
    </div>
  )
}

function UserOrders({ orders }) {
  const { user } = useAuth()
  const toast = useToast()
  const [openId, setOpenId] = useState(null)

  const cancel = async (o) => {
    if (!confirm(`Cancel order ${o.code}?`)) return
    try {
      await backend.updateOrderStatus(o.id, 'cancelled', 'Cancelled by customer')
      toast('Order cancelled')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const activeCount = (orders || []).filter((o) => !['delivered', 'cancelled'].includes(o.status)).length
  const deliveredCount = (orders || []).filter((o) => o.status === 'delivered').length

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <Eyebrow>User portal</Eyebrow>
          <h1>Hello, {(user.name || 'there').split(' ')[0]}.</h1>
          <p className="muted">Track your active shop requests, check courier updates, or browse new essentials.</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn--emerald btn--sm" to="/shop">Shop salon care</Link>
          <Link className="btn btn--outline btn--sm" to="/cart">Open bag</Link>
        </div>
      </div>

      <ul className="kpis kpis--3">
        <li className="kpi">
          <span>Active orders</span>
          <strong>{activeCount}</strong>
          <small>In progress with Leaf</small>
        </li>
        <li className="kpi">
          <span>Delivered</span>
          <strong>{deliveredCount}</strong>
          <small>Completed orders</small>
        </li>
        <li className="kpi">
          <span>Total orders</span>
          <strong>{orders ? orders.length : '—'}</strong>
          <small>All time</small>
        </li>
      </ul>

      <section className="dash-card">
        <header>
          <h2>Your orders &amp; live tracking</h2>
          <Link to="/user/track" className="link-btn">Track by code</Link>
        </header>
        {!orders ? (
          <div className="page-loading"><Spinner /></div>
        ) : !orders.length ? (
          <div className="empty">
            <p className="muted">No orders yet. Once you submit an order request from the shop, you can follow every update live here.</p>
            <Link className="btn btn--emerald btn--sm" to="/shop">Browse the shop</Link>
          </div>
        ) : (
          <ul className="order-list">
            {orders.map((o) => {
              const isOpen = openId === o.id || (openId === null && orders[0]?.id === o.id)
              return (
                <li key={o.id} className={`order-row ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="order-row__head"
                    onClick={() => setOpenId(isOpen ? '' : o.id)}
                    aria-expanded={isOpen}
                  >
                    <strong>{o.code}</strong>
                    <span>{fmtDate(o.createdAt)}</span>
                    <span>{o.count} item{o.count > 1 ? 's' : ''}</span>
                    <span>{inr(o.subtotal)}</span>
                    <StatusPill status={o.status} />
                  </button>
                  {isOpen && (
                    <div className="order-row__body">
                      <p className="muted">{statusInfo[o.status]?.hint}</p>
                      <TrackingCard tracking={o.tracking} />
                      <OrderTimeline status={o.status} history={o.history} />
                      <ul className="placed__items">
                        {o.items.map((i) => (
                          <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>
                        ))}
                      </ul>
                      <p className="muted small" style={{ marginTop: 12 }}>
                        Deliver to: {o.customer.address}, {o.customer.city} {o.customer.pincode}
                      </p>
                      {o.status === 'requested' && (
                        <div className="btn-row" style={{ marginTop: 16 }}>
                          <button type="button" className="btn btn--outline btn--sm" onClick={() => cancel(o)}>
                            Cancel order request
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function UserTrack() {
  const { user } = useAuth()
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState(user?.phone || '')
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setRes(null)
    try {
      setRes(await backend.trackOrder(code, phone))
    } catch (x) {
      setErr(x.message)
    }
    setBusy(false)
  }

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <Eyebrow>Live tracking</Eyebrow>
          <h1>Track an order</h1>
          <p className="muted">Look up any Leaf order using its code (e.g. LEAF-26A1) and phone number.</p>
        </div>
      </div>

      <div className="dash-cols">
        <form className="dash-card" onSubmit={submit}>
          <header><h2>Order lookup</h2></header>
          <div className="form-grid">
            <Field label="Order code">
              <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="LEAF-XXXX" />
            </Field>
            <Field label="WhatsApp / phone number">
              <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
            </Field>
          </div>
          {err && <p className="form-error" role="alert">{err}</p>}
          <button type="submit" className="btn btn--emerald" disabled={busy}>
            {busy ? 'Checking…' : 'Check status'}
          </button>
        </form>

        <section className="dash-card">
          <header><h2>Status result</h2></header>
          {!res ? (
            <p className="muted">Enter an order code and phone number to view live fulfillment stages and courier tracking details.</p>
          ) : (
            <div>
              <div className="placed__row">
                <strong>{res.code}</strong>
                <StatusPill status={res.status} />
                <span>{statusInfo[res.status]?.hint}</span>
              </div>
              <TrackingCard tracking={res.tracking} />
              <OrderTimeline status={res.status} history={res.history} />
              <ul className="placed__items">
                {res.items.map((i) => (
                  <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>
                ))}
                <li className="placed__total"><span>Total</span><strong>{inr(res.subtotal)}</strong></li>
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function UserProfile() {
  const { user, updateProfile } = useAuth()
  const toast = useToast()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() })
      toast('Profile updated')
    } catch (err) {
      toast(err.message, 'error')
    }
    setBusy(false)
  }

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <Eyebrow>Profile</Eyebrow>
          <h1>Your details</h1>
          <p className="muted">Keep your name and WhatsApp number up to date for faster shop checkouts.</p>
        </div>
      </div>

      <form className="dash-card" style={{ maxWidth: 560 }} onSubmit={save}>
        <div className="form-grid">
          <Field label="Email">
            <input value={user?.email || ''} disabled />
          </Field>
          <Field label="Full name">
            <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="WhatsApp number" hint="Used for order confirmations and delivery updates.">
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="10-digit mobile number" />
          </Field>
        </div>
        <button type="submit" className="btn btn--emerald" disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}

/** Dedicated User Portal (/user/*) — orders, tracking & customer profile. */
export default function UserPortal() {
  useSeo({ title: 'User portal', path: '/user', noindex: true })
  const { user } = useAuth()
  const orders = useOrders('mine', user?.uid)
  const { count: bagCount } = useCart()

  const activeCount = (orders || []).filter((o) => !['delivered', 'cancelled'].includes(o.status)).length

  const navItems = [
    { to: '/user', end: true, label: 'My orders', badge: activeCount, icon: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2' },
    { to: '/user/track', label: 'Track an order', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' },
    { to: '/user/profile', label: 'Profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0' },
    { to: '/shop', label: 'Browse shop', icon: 'M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0l9 5 9-5M12 13v8' },
    { to: '/cart', label: 'Your bag', badge: bagCount, icon: 'M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 7H6' },
  ]

  return (
    <PortalShell portalName="User portal" roleLabel="Customer" roleTone="user" navItems={navItems} liveLabel="Signed in">
      <Routes>
        <Route index element={<UserOrders orders={orders} />} />
        <Route path="track" element={<UserTrack />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="*" element={<Navigate to="/user" replace />} />
      </Routes>
    </PortalShell>
  )
}
