import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import OrderTimeline from '../components/OrderTimeline.jsx'
import { Eyebrow, Spinner, StatusPill, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { STAFF_ROLES, statusInfo } from '../data/roles.js'
import { backend } from '../lib/backend.js'
import { fmtDate } from '../lib/orderUtils.js'
import { useAuth, useOrders, useToast } from '../lib/store.jsx'

/** Customer account: live list of their orders with tracking and cancel-before-confirm. */
export default function Account() {
  useSeo({ title: 'My orders', path: '/account', noindex: true })
  const { user, signOut } = useAuth()
  const orders = useOrders('mine', user?.uid)
  const toast = useToast()
  const [openId, setOpenId] = useState(null)
  if (STAFF_ROLES.includes(user.role)) return <Navigate to="/dashboard" replace />

  const cancel = async (o) => {
    if (!confirm(`Cancel order ${o.code}?`)) return
    try {
      await backend.updateOrderStatus(o.id, 'cancelled', 'Cancelled by customer')
      toast('Order cancelled')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="page page--account">
      <section className="section section--ivory section--first">
        <div className="container">
          <div className="account__head">
            <div>
              <Eyebrow>Customer account</Eyebrow>
              <h1 className="display">Hello, {(user.name || 'there').split(' ')[0]}.</h1>
              <p className="muted">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
            </div>
            <div className="btn-row">
              <Link className="btn btn--emerald" to="/shop">Shop</Link>
              <button type="button" className="btn btn--outline" onClick={signOut}>Sign out</button>
            </div>
          </div>

          <h2 className="display display--sm">Your orders</h2>
          {!orders ? (
            <div className="page-loading"><Spinner /></div>
          ) : !orders.length ? (
            <div className="empty">
              <p className="lede">No orders yet. Once you send an order request, it appears here with live status updates.</p>
              <Link className="btn btn--emerald" to="/shop">Browse the shop</Link>
            </div>
          ) : (
            <ul className="order-list">
              {orders.map((o) => (
                <li key={o.id} className={`order-row ${openId === o.id ? 'is-open' : ''}`}>
                  <button type="button" className="order-row__head" onClick={() => setOpenId(openId === o.id ? null : o.id)} aria-expanded={openId === o.id}>
                    <strong>{o.code}</strong>
                    <span>{fmtDate(o.createdAt)}</span>
                    <span>{o.count} item{o.count > 1 ? 's' : ''}</span>
                    <span>{inr(o.subtotal)}</span>
                    <StatusPill status={o.status} />
                  </button>
                  {openId === o.id && (
                    <div className="order-row__body">
                      <p className="muted">{statusInfo[o.status]?.hint}</p>
                      <OrderTimeline status={o.status} history={o.history} />
                      <ul className="placed__items">
                        {o.items.map((i) => <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>)}
                      </ul>
                      <p className="muted">Deliver to: {o.customer.address}, {o.customer.city} {o.customer.pincode}</p>
                      {o.status === 'requested' && (
                        <button type="button" className="btn btn--outline btn--sm" onClick={() => cancel(o)}>
                          Cancel order
                        </button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
