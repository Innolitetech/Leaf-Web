import { useState } from 'react'
import OrderTimeline from '../components/OrderTimeline.jsx'
import { Eyebrow, Field, StatusPill, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { statusInfo } from '../data/roles.js'
import { backend } from '../lib/backend.js'

export default function Track() {
  useSeo({ title: 'Track an order', description: 'Track your Leaf shop order with your order code and phone number.', path: '/track' })
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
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
    <div className="page page--track">
      <section className="section section--sage section--first">
        <div className="container track">
          <div>
            <Eyebrow>Order tracking</Eyebrow>
            <h1 className="display display--xl">Track your order.</h1>
            <p className="lede">
              Enter the order code from your confirmation (starting with LEAF-) and the WhatsApp number used when ordering. You can also reply <strong>STATUS LEAF-XXXX</strong> on WhatsApp.
            </p>
          </div>
          <form className="window window--dark track__form" onSubmit={submit}>
            <Field label="Order code">
              <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="LEAF-XXXXXXX" />
            </Field>
            <Field label="Phone number">
              <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
            </Field>
            <button type="submit" className="btn btn--gold btn--block" disabled={busy}>
              {busy ? 'Checking…' : 'Check order status'}
            </button>
            {err && <p className="form-error" role="alert">{err}</p>}
          </form>
        </div>
        {res && (
          <div className="container">
            <div className="window window--form track__result">
              <div className="placed__row">
                <strong>{res.code}</strong>
                <StatusPill status={res.status} />
                <span>{statusInfo[res.status]?.hint}</span>
              </div>
              {res.tracking && (res.tracking.courier || res.tracking.trackingId || res.tracking.trackingUrl) && (
                <div className="tracking-card">
                  <div>
                    <small>Shipment tracking</small>
                    <strong>{[res.tracking.courier, res.tracking.trackingId].filter(Boolean).join(' · ') || 'Tracking link ready'}</strong>
                  </div>
                  {res.tracking.trackingUrl && (
                    <a className="btn btn--outline btn--sm" href={res.tracking.trackingUrl} target="_blank" rel="noreferrer">
                      Open courier tracking ↗
                    </a>
                  )}
                </div>
              )}
              <OrderTimeline status={res.status} history={res.history} />
              <ul className="placed__items">
                {res.items.map((i) => (
                  <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>
                ))}
                <li className="placed__total"><span>Total</span><strong>{inr(res.subtotal)}</strong></li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
