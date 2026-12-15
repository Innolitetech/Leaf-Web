import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eyebrow, Field, ProductMedia, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { backend } from '../lib/backend.js'
import { useAuth, useCart, useToast } from '../lib/store.jsx'

export default function Checkout() {
  useSeo({ title: 'Order request', path: '/checkout', noindex: true })
  const { user } = useAuth()
  const { items, subtotal, count, clear } = useCart()
  const toast = useToast()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', city: 'Madurai', pincode: '', notes: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (!count && !placed) return <Navigate to="/cart" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone)) return setError('Enter a valid 10-digit WhatsApp number.')
    if (!/^\d{6}$/.test(form.pincode)) return setError('Enter a valid 6-digit pincode.')
    setBusy(true)
    try {
      const order = await backend.createOrder({ customer: { ...form, email: user.email }, items })
      setPlaced(true)
      toast('Order request sent to Leaf')
      nav(`/order/${order.code}`, { state: { order }, replace: true })
      clear()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="page page--checkout">
      <section className="section section--ivory section--first">
        <div className="container">
          <Eyebrow>Order request</Eyebrow>
          <h1 className="display">Delivery details</h1>
          <div className="checkout">
            <form className="window window--form" onSubmit={submit}>
              <div className="form-grid">
                <Field label="Full name">
                  <input required value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your name" />
                </Field>
                <Field label="WhatsApp number" hint="Leaf confirms your order on this number.">
                  <input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="10-digit mobile number" />
                </Field>
                <Field label="Delivery address">
                  <textarea required rows="3" value={form.address} onChange={set('address')} autoComplete="street-address" placeholder="House / street / area / landmark" />
                </Field>
                <div className="form-grid__pair">
                  <Field label="City">
                    <input required value={form.city} onChange={set('city')} autoComplete="address-level2" />
                  </Field>
                  <Field label="Pincode">
                    <input required inputMode="numeric" maxLength="6" value={form.pincode} onChange={set('pincode')} autoComplete="postal-code" placeholder="625001" />
                  </Field>
                </div>
                <Field label="Notes (optional)">
                  <textarea rows="2" value={form.notes} onChange={set('notes')} placeholder="Preferred delivery time, gift note, or salon pick-up" />
                </Field>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn--emerald btn--lg btn--block" disabled={busy}>
                {busy ? 'Sending…' : `Send order request · ${inr(subtotal)}`}
              </button>
              <p className="form-fine">No payment is taken now. Leaf will message you on WhatsApp to confirm availability, delivery charges and payment.</p>
            </form>
            <aside className="summary summary--light">
              <h2>{count} item{count > 1 ? 's' : ''}</h2>
              <ul>
                {items.map((i) => (
                  <li key={i.id}>
                    <span className="summary__thumb"><ProductMedia product={i} /></span>
                    <span>{i.name}<small>{i.size} × {i.qty}</small></span>
                    <strong>{inr(i.price * i.qty)}</strong>
                  </li>
                ))}
              </ul>
              <dl><div><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div></dl>
              <Link to="/cart" className="link-btn">Edit bag</Link>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}
