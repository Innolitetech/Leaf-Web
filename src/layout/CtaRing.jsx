import { useId } from 'react'
import { Link } from 'react-router-dom'
import BorderTrail from '../components/BorderTrail.jsx'

function Ticks({ id, lit = false }) {
  const n = 132
  const ticks = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const long = i % 6 === 0
    const r1 = 380
    const r2 = long ? 352 : 362
    ticks.push(
      <line key={i} x1={410 + Math.cos(a) * r1} y1={410 + Math.sin(a) * r1} x2={410 + Math.cos(a) * r2} y2={410 + Math.sin(a) * r2} strokeWidth={long ? 3 : 2} strokeLinecap="round" />,
    )
  }
  return (
    <g stroke={lit ? `url(#lit-${id})` : 'currentColor'} mask={lit ? `url(#band-${id})` : undefined}>
      {ticks}
      <circle cx="410" cy="410" r="340" fill="none" strokeWidth={lit ? 1.4 : 0.8} />
    </g>
  )
}

/**
 * Pre-footer call to action — Leaf version of the Adapty banner pattern:
 * a card floating on an emerald glow with an engraved tick ring and a band of
 * champagne light that sweeps up and down the ring.
 */
export default function CtaRing() {
  const id = useId().replace(/:/g, '')
  return (
    <section className="cta-ring" aria-labelledby={`cta-${id}`}>
      <div className="cta-ring__glow" aria-hidden="true" />
      <div className="container">
        <div className="cta-ring__card">
          <BorderTrail size={140} duration={9} />
          <svg className="cta-ring__art" viewBox="0 0 820 820" aria-hidden="true">
            <defs>
              <linearGradient id={`lit-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#84CC16" />
                <stop offset="0.5" stopColor="#C9A45C" />
                <stop offset="1" stopColor="#0B4035" />
              </linearGradient>
              <linearGradient id={`fade-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id={`band-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="820" height="820">
                <rect className="cta-ring__band" x="0" y="0" width="820" height="150" fill={`url(#fade-${id})`} />
              </mask>
            </defs>
            <g className="cta-ring__ticks"><Ticks id={id} /></g>
            <Ticks id={id} lit />
          </svg>
          <div className="cta-ring__content">
            <span className="cta-ring__tile"><img src="/leaf-logo-badge.svg" alt="" width="64" height="64" /></span>
            <h2 id={`cta-${id}`}>
              Your next beauty experience <em>begins here.</em>
            </h2>
            <p>Tell us what you’re looking for and the Leaf team can guide you to the right experience — or take a little of the salon home from the Leaf shop.</p>
            <div className="cta-ring__actions">
              <Link className="btn btn--emerald" to="/contact">Send an enquiry</Link>
              <Link className="btn btn--outline" to="/shop">Shop Leaf care</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
