import { Link, useLocation, useParams } from 'react-router-dom'
import BorderTrail from '../components/BorderTrail.jsx'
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
          <div className="placed__seal" aria-hidden="true"><img src="/leaf-logo-badge.svg" alt="" /></div>
          <Eyebrow>Order request sent</Eyebrow>
          <h1 className="display">Thank you, <em>{order.customer.name.split(' ')[0]}.</em></h1>
          <p className="lede">Your order <strong>{order.code}</strong> has reached the Leaf team. They’ll confirm it with you on WhatsApp at {order.customer.phone}.</p>

          <div className="window window--form placed__card">
            <BorderTrail size={120} duration={8} />
            <div className="placed__row">
              <StatusPill status={order.status} />
              <span>{statusInfo[order.status]?.hint}</span>
            </div>
            <OrderTimeline status={order.status} history={order.history} />
            <ul className="placed__items">
              {order.items.map((i) => (
                <li key={i.id}><span>{i.name} <small>× {i.qty}</small></span><strong>{inr(i.price * i.qty)}</strong></li>
              ))}
              <li className="placed__total"><span>Total</span><strong>{inr(order.subtotal)}</strong></li>
            </ul>
            <div className="wa-status">
              {isDemo ? (
                <p>Demo mode — in production the Leaf WhatsApp bot alerts the team the moment this order arrives.</p>
              ) : bot === 'sent' ? (
                <p>✓ Leaf’s WhatsApp line has been notified automatically.</p>
              ) : bot === 'failed' ? (
                <p>We couldn’t reach Leaf’s WhatsApp line automatically — please send the message below.</p>
              ) : (
                <p>Notifying Leaf on WhatsApp…</p>
              )}
              {wa && <a className="btn btn--whatsapp" href={wa} target="_blank" rel="noreferrer">Also send on WhatsApp ↗</a>}
            </div>
          </div>
          <div className="btn-row">
            <Link className="btn btn--emerald" to="/account">View my orders</Link>
            <Link className="btn btn--outline" to="/shop">Keep shopping</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
