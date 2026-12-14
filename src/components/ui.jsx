import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ProductArt from './ProductArt.jsx'
import { statusInfo } from '../data/roles.js'

const SITE = 'Leaf Professional Salon & Spa'

/** Per-route <title>, description, canonical and robots. */
export function useSeo({ title, description, path, noindex = false }) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Madurai`
    const set = (sel, attr, val, create) => {
      let el = document.head.querySelector(sel)
      if (!el) {
        el = document.createElement(create.tag)
        Object.entries(create.attrs).forEach(([k, v]) => el.setAttribute(k, v))
        document.head.appendChild(el)
      }
      el.setAttribute(attr, val)
    }
    if (description) {
      set('meta[name="description"]', 'content', description, { tag: 'meta', attrs: { name: 'description' } })
      set('meta[property="og:description"]', 'content', description, { tag: 'meta', attrs: { property: 'og:description' } })
    }
    set('meta[property="og:title"]', 'content', document.title, { tag: 'meta', attrs: { property: 'og:title' } })
    set('meta[name="robots"]', 'content', noindex ? 'noindex, nofollow' : 'index, follow', { tag: 'meta', attrs: { name: 'robots' } })
    if (path) set('link[rel="canonical"]', 'href', `${window.location.origin}${path}`, { tag: 'link', attrs: { rel: 'canonical' } })
  }, [title, description, path, noindex])
}

export function Eyebrow({ children, light = false }) {
  return (
    <p className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>
      <span className="eyebrow__star" aria-hidden="true">✦</span>
      {children}
    </p>
  )
}

export function ProductMedia({ product, className = '' }) {
  return product.image ? (
    <img className={`product-photo ${className}`} src={product.image} alt={product.name} loading="lazy" />
  ) : (
    <ProductArt art={product.art} name={product.name} size={product.size} className={className} />
  )
}

export function StatusPill({ status }) {
  const s = statusInfo[status] || { label: status, tone: 'muted' }
  return <span className={`status status--${s.tone}`}>{s.label}</span>
}

export function DemoBanner({ children }) {
  return (
    <p className="demo-note">
      <span aria-hidden="true">◌</span> {children}
    </p>
  )
}

export function ArrowLink({ to, children, light = false, ...rest }) {
  const cls = `arrow-link ${light ? 'arrow-link--light' : ''}`
  return to?.startsWith('http') ? (
    <a className={cls} href={to} target="_blank" rel="noreferrer" {...rest}>
      {children} <span aria-hidden="true">↗</span>
    </a>
  ) : (
    <Link className={cls} to={to} {...rest}>
      {children} <span aria-hidden="true">→</span>
    </Link>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function Spinner() {
  return <span className="spinner" aria-label="Loading" />
}
