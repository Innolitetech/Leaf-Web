import { Link } from 'react-router-dom'
import { Eyebrow, Spinner, StatusPill } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { can, roleInfo } from '../data/roles.js'
import { getActiveAnnouncements } from '../layout/AnnouncementBar.jsx'
import { fmtDate } from '../lib/orderUtils.js'
import { useAuth, useSettings } from '../lib/store.jsx'

export default function Overview({ orders, products, basePath = '/owner', portalTitle }) {
  const { user } = useAuth()
  const settings = useSettings()
  const role = user.role
  const info = roleInfo[role]
  if (!orders) return <div className="page-loading"><Spinner /></div>

  const by = (s) => orders.filter((o) => (Array.isArray(s) ? s.includes(o.status) : o.status === s))
  const live = orders.filter((o) => o.status !== 'cancelled')
  const revenue = by('delivered').reduce((s, o) => s + o.subtotal, 0)
  const pipeline = by(['confirmed', 'packing', 'packed', 'dispatched']).reduce((s, o) => s + o.subtotal, 0)
  const lowStock = (products || []).filter((p) => (p.stock ?? 0) <= 5)
  const announcements = getActiveAnnouncements(settings)

  const kpis =
    role === 'packer'
      ? [
          ['To pack', by('confirmed').length, 'Confirmed by Leaf, waiting for you'],
          ['Packing', by('packing').length, 'In progress at the station'],
          ['Ready', by('packed').length, 'Packed — mark dispatched when it leaves'],
          ['Dispatched', by('dispatched').length, 'On the way to customers'],
        ]
      : [
          ['New requests', by('requested').length, 'Waiting for confirmation'],
          ['In progress', by(['confirmed', 'packing', 'packed', 'dispatched']).length, `${inr(pipeline)} in the pipeline`],
          ['Delivered', by('delivered').length, can.seeRevenue(role) ? `${inr(revenue)} delivered value` : 'Completed deliveries'],
          ['Low stock', lowStock.length, `${(products || []).length} products in catalogue`],
        ]

  const focus = role === 'packer' ? by(['confirmed', 'packing', 'packed']) : live

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <Eyebrow>{portalTitle || info.portal}</Eyebrow>
          <h1>Good to see you, {(user.name || '').split(' ')[0] || info.label}.</h1>
          <p className="muted">{info.summary}</p>
        </div>
        {role === 'owner' && (
          <div className="btn-row">
            <Link className="btn btn--emerald btn--sm" to={`${basePath}/announcements`}>Post announcement</Link>
            <Link className="btn btn--outline btn--sm" to={`${basePath}/products`}>Manage stock</Link>
          </div>
        )}
      </div>

      <ul className="kpis">
        {kpis.map(([label, value, hint]) => (
          <li key={label} className="kpi">
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{hint}</small>
          </li>
        ))}
      </ul>

      <div className="dash-cols">
        <section className="dash-card">
          <header>
            <h2>{role === 'packer' ? 'Your packing queue' : 'Recent orders & tracking'}</h2>
            <Link to={`${basePath}/orders`} className="link-btn">All orders</Link>
          </header>
          {focus.length === 0 ? (
            <p className="muted dash-empty">{role === 'packer' ? 'Nothing to pack right now.' : 'No active orders yet. New requests appear here instantly.'}</p>
          ) : (
            <ul className="mini-orders">
              {focus.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link to={`${basePath}/orders?open=${o.id}`}>
                    <strong>{o.code}</strong>
                    <span>{o.customer.name}</span>
                    <span>{o.count} item{o.count > 1 ? 's' : ''}{role !== 'packer' ? ` · ${inr(o.subtotal)}` : ''}</span>
                    <span className="muted">{fmtDate(o.createdAt)}</span>
                    <StatusPill status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="dash-stack">
          {role === 'owner' && (
            <section className="dash-card">
              <header>
                <h2>Website announcement bar</h2>
                <Link to={`${basePath}/announcements`} className="link-btn">Manage</Link>
              </header>
              {announcements.length > 0 ? (
                <div className="ann-summary">
                  <p className="muted small">{announcements.length} active banner{announcements.length > 1 ? 's' : ''} showing on the website:</p>
                  <div className={`ann-preview ann-preview--${announcements[0].tone || 'gold'}`}>
                    <span>{announcements[0].text}</span>
                    {announcements[0].ctaLabel && <span className="ann-preview__cta">{announcements[0].ctaLabel}</span>}
                  </div>
                </div>
              ) : (
                <p className="muted">No active banner right now. Publish an announcement to highlight bridal bookings, offers, or hours.</p>
              )}
            </section>
          )}

          {role !== 'packer' && (
            <section className="dash-card">
              <header>
                <h2>Stock alerts</h2>
                <Link to={`${basePath}/products`} className="link-btn">Update stock</Link>
              </header>
              {lowStock.length === 0 ? (
                <p className="muted">Every product is well stocked (above 5 units).</p>
              ) : (
                <ul className="low-stock-list">
                  {lowStock.slice(0, 5).map((p) => (
                    <li key={p.id}>
                      <span>{p.name}</span>
                      <span className={`stock-tag ${(p.stock ?? 0) === 0 ? 'stock-tag--out' : 'stock-tag--low'}`}>
                        {(p.stock ?? 0) === 0 ? 'Out of stock' : `${p.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="dash-card dash-card--role">
            <header><h2>Your access · {info.label}</h2></header>
            <p className="muted">{info.headline}</p>
            <ul className="ticks">{info.can.map((c) => <li key={c}>{c}</li>)}</ul>
            {info.cannot.length > 0 && <ul className="crosses crosses--dark">{info.cannot.map((c) => <li key={c}>{c}</li>)}</ul>}
          </section>
        </div>
      </div>
    </div>
  )
}
