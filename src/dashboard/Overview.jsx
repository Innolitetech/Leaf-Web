import { Link } from 'react-router-dom'
import BorderTrail from '../components/BorderTrail.jsx'
import { Spinner, StatusPill } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { can, roleInfo } from '../data/roles.js'
import { fmtDate } from '../lib/orderUtils.js'
import { useAuth } from '../lib/store.jsx'

export default function Overview({ orders }) {
  const { user } = useAuth()
  const role = user.role
  const info = roleInfo[role]
  if (!orders) return <div className="page-loading"><Spinner /></div>

  const by = (s) => orders.filter((o) => (Array.isArray(s) ? s.includes(o.status) : o.status === s))
  const live = orders.filter((o) => o.status !== 'cancelled')
  const revenue = by('delivered').reduce((s, o) => s + o.subtotal, 0)
  const pipeline = by(['confirmed', 'packing', 'packed', 'dispatched']).reduce((s, o) => s + o.subtotal, 0)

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
          ['Delivered', by('delivered').length, can.seeRevenue(role) ? `${inr(revenue)} delivered value` : ''],
          ['All orders', live.length, `${by('cancelled').length} cancelled`],
        ]

  const focus = role === 'packer' ? by(['confirmed', 'packing', 'packed']) : by('requested')

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <p className="eyebrow"><span className="eyebrow__star">✦</span>{info.portal}</p>
          <h1>Good to see you, {(user.name || '').split(' ')[0] || info.label}.</h1>
          <p className="muted">{info.summary}</p>
        </div>
      </div>

      <ul className="kpis">
        {kpis.map(([label, value, hint], i) => (
          <li key={label} className="kpi">
            {i === 0 && <BorderTrail size={90} duration={6} />}
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{hint}</small>
          </li>
        ))}
      </ul>

      <div className="dash-cols">
        <section className="dash-card">
          <header>
            <h2>{role === 'packer' ? 'Your packing queue' : 'Needs your attention'}</h2>
            <Link to="/dashboard/orders" className="link-btn">All orders →</Link>
          </header>
          {focus.length === 0 ? (
            <p className="muted dash-empty">{role === 'packer' ? 'Nothing to pack right now.' : 'No new order requests. New ones appear here instantly.'}</p>
          ) : (
            <ul className="mini-orders">
              {focus.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link to={`/dashboard/orders?open=${o.id}`}>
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

        <section className="dash-card dash-card--role">
          <header><h2>Your role · {info.label}</h2></header>
          <p className="muted">{info.headline}</p>
          <ul className="ticks">{info.can.map((c) => <li key={c}>{c}</li>)}</ul>
          {info.cannot.length > 0 && <ul className="crosses crosses--dark">{info.cannot.map((c) => <li key={c}>{c}</li>)}</ul>}
        </section>
      </div>
    </div>
  )
}
