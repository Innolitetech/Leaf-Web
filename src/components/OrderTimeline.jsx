import { statusInfo } from '../data/roles.js'
import { fmtDate } from '../lib/orderUtils.js'

const PATH = ['requested', 'confirmed', 'packing', 'packed', 'dispatched', 'delivered']

/** Horizontal progress of an order through its lifecycle. */
export default function OrderTimeline({ status, history = [] }) {
  if (status === 'cancelled') {
    const at = history.find((h) => h.status === 'cancelled')?.at
    return <p className="timeline-cancelled">This order was cancelled{at ? ` · ${fmtDate(at)}` : ''}.</p>
  }
  const reached = PATH.indexOf(status)
  return (
    <ol className="timeline" style={{ '--progress': reached / (PATH.length - 1) }}>
      {PATH.map((s, i) => {
        const h = history.findLast?.((x) => x.status === s) || [...history].reverse().find((x) => x.status === s)
        return (
          <li key={s} className={i < reached ? 'is-done' : i === reached ? 'is-current' : ''}>
            <span className="timeline__dot" aria-hidden="true" />
            <strong>{statusInfo[s].label}</strong>
            <small>{h ? fmtDate(h.at) : ' '}</small>
          </li>
        )
      })}
    </ol>
  )
}
