import { Link, useLocation, useParams } from 'react-router-dom'
import OrderTimeline from '../components/OrderTimeline.jsx'
import { Eyebrow, StatusPill, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { statusInfo } from '../data/roles.js'
import { isDemo } from '../lib/backend.js'
import { orderMessage, waLink } from '../lib/orderUtils.js'
import { useAuth, useOrders, useSettings } from '../lib/store.jsx'

export default function OrderPlaced() {
  useSeo({ title: 'Order request sent', path: '/order', noindex: true })
  const { code } = useParams()
  const { state } = useLocation()
  const { user } = useAuth()
  const orders = useOrders('mine', user?.uid)
  const settings = useSettings()
  const order = orders?.find((o) => o.code === code) || state?.order
  if (!order) return <div className="section section--first container"><p>Loading your order…</p></div>

  const wa = waLink(orderMessage(order), settings.whatsappNumber || undefined)
  const bot = order.whatsapp?.status

  return (
    <div className="page page--placed">
      <section className="section section--ivory section--first">
        <div className="container placed">
          <div className="placed__seal" aria-hidden="true"><img src="/leaf-logo-badge.svg" alt="" width="96" height="96" /></div>
          <Eyebrow>Order request received</Eyebrow>
          <h1 className="display">Thank you, {order.customer.name.split(' ')[0]}.</h1>
          <p className="lede">
            Your order <strong>{order.code}</strong> has reached the Leaf team. We will confirm it with you on WhatsApp at {order.customer.phone}.
          </p>

          <div className="window window--form placed__card">
            <div className="placed__row">
              <StatusPill status={order.status} />
              <span>{statusInfo[order.status]?.hint}</span>
            </div>
            {order.tracking && (order.tracking.courier || order.tracking.trackingId || order.tracking.trackingUrl) && (
              <div className="tracking-card">
                <div>
                  <small>Shipment tracking</small>
                  <strong>{[order.tracking.courier, order.tracking.trackingId].filter(Boolean).join(' · ') || 'Tracking link ready'}</strong>
                </div>
                {order.tracking.trackingUrl && (
                  <a className="btn btn--outline btn--sm" href={order.tracking.trackingUrl} target="_blank" rel="noreferrer">
                    Open courier tracking ↗
                  </a>
                )}
              </div>
            )}
            <OrderTimeline status={order.status} history={order.history} />
            <ul className="placed__items">
              {order.items.map((i) => (
                <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>
              ))}
              <li className="placed__total"><span>Total</span><strong>{inr(order.subtotal)}</strong></li>
            </ul>
            <div className="wa-status">
              {isDemo ? (
                <p>Demo preview — when connected to WhatsApp, Leaf receives this request automatically.</p>
              ) : bot === 'sent' ? (
                <p>Leaf’s WhatsApp line has been notified automatically.</p>
              ) : bot === 'failed' ? (
                <p>Automatic WhatsApp alert could not be sent — use the button to forward your order directly.</p>
              ) : (
                <p>Notifying Leaf on WhatsApp…</p>
              )}
              {wa && <a className="btn btn--whatsapp" href={wa} target="_blank" rel="noreferrer">Send on WhatsApp ↗</a>}
            </div>
          </div>
          <div className="btn-row">
            <Link className="btn btn--emerald" to="/user">View my orders</Link>
            <Link className="btn btn--outline" to="/shop">Continue shopping</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
