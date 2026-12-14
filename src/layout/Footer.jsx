import { Link } from 'react-router-dom'
import { brand } from '../data/site.js'
import CtaRing from './CtaRing.jsx'

const cols = [
  { title: 'Explore', links: [['Home', '/'], ['Services', '/services'], ['Bridal & Groom', '/bridal'], ['Gallery', '/gallery']] },
  { title: 'Shop', links: [['All products', '/shop'], ['Your bag', '/cart'], ['Track an order', '/track'], ['My orders', '/account']] },
  { title: 'More Leaf', links: [['About', '/about'], ['Muhurtham calendar', '/muhurtham'], ['Leaf Academy', '/academy'], ['Contact', '/contact']] },
]

export default function Footer({ cta = true }) {
  return (
    <>
      {cta && <CtaRing />}
      <footer className="site-footer">
        <div className="container site-footer__top">
          <div className="site-footer__brand">
            <img src="/leaf-logo.svg" alt="Leaf Professional Salon & Spa" width="220" height="138" loading="lazy" />
            <p>{brand.summary}</p>
            <a className="arrow-link arrow-link--light" href={brand.instagram} target="_blank" rel="noreferrer">
              Instagram {brand.instagramHandle} <span aria-hidden="true">↗</span>
            </a>
          </div>
          {cols.map((c) => (
            <nav key={c.title} className="site-footer__col" aria-label={c.title}>
              <h3>{c.title}</h3>
              <ul>
                {c.links.map(([l, to]) => (
                  <li key={to}>
                    <Link to={to}>{l}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="site-footer__col">
            <h3>Contact</h3>
            <p>{brand.location}</p>
            <p className="muted">Phone and hours to be confirmed</p>
            <Link className="btn btn--gold btn--sm" to="/contact">Start an enquiry</Link>
          </div>
        </div>
        <div className="site-footer__word" aria-hidden="true">Leaf</div>
        <div className="container site-footer__legal">
          <span>© {new Date().getFullYear()} {brand.name}</span>
          <span className="site-footer__staff">
            <Link to="/login">Staff &amp; customer sign in</Link>
            <span aria-hidden="true">·</span>
            <span>Information subject to confirmation</span>
          </span>
        </div>
      </footer>
    </>
  )
}
