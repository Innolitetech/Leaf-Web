import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, ProductMedia, Spinner, useSeo } from '../components/ui.jsx'
import { productCategories, inr } from '../data/products.js'
import { useCart, useProducts, useToast } from '../lib/store.jsx'

const steps = [
  ['1', 'Add to your bag', 'Choose from Leaf’s curated hair and skin care essentials.'],
  ['2', 'Send an order request', 'Share your delivery details — no online payment required.'],
  ['3', 'Confirmed on WhatsApp', 'Our team confirms availability, delivery and payment personally.'],
  ['4', 'Track it live', 'Follow every stage from confirmed to packed, dispatched and delivered.'],
]

export function ProductCard({ p }) {
  const { add } = useCart()
  const toast = useToast()
  const low = p.stock > 0 && p.stock <= 5
  return (
    <li className="product-card" data-reveal>
      <Link to={`/shop/${p.id}`} className="product-card__media" aria-label={p.name}>
        <ProductMedia product={p} />
        {low && <span className="badge">Only {p.stock} left</span>}
        {!p.stock && <span className="badge badge--muted">Sold out</span>}
      </Link>
      <div className="product-card__body">
        <span className="product-card__cat">{p.category} · {p.size}</span>
        <h3><Link to={`/shop/${p.id}`}>{p.name}</Link></h3>
        <p>{p.tagline}</p>
        <div className="product-card__row">
          <span className="price">{inr(p.price)}</span>
          <button
            type="button"
            className="btn btn--emerald btn--sm"
            disabled={!p.stock}
            onClick={() => (add(p), toast(`${p.name} added to your bag`))}
          >
            {p.stock ? 'Add to bag' : 'Sold out'}
          </button>
        </div>
      </div>
    </li>
  )
}

export default function Shop() {
  useSeo({
    title: 'Shop',
    description: 'Shop Leaf’s salon-care essentials — hair spa, keratin care, hair oil, serums and skin care. Order online, confirmed on WhatsApp.',
    path: '/shop',
  })
  const products = useProducts()
  const [cat, setCat] = useState('All')
  const page = usePageMotion([cat, products?.length])
  const list = (products || []).filter((p) => cat === 'All' || p.category === cat)

  return (
    <div ref={page} className="page page--shop">
      <section className="page-hero page-hero--ivory page-hero--compact">
        <div className="container split-head">
          <div>
            <Eyebrow>The Leaf shop</Eyebrow>
            <h1 className="display display--xl" data-split>Salon care, taken home.</h1>
          </div>
          <div data-reveal>
            <p className="lede">
              Hair and skin essentials chosen by our stylists. Submit an order request online and we confirm everything with you on WhatsApp.
            </p>
            <ArrowLink to="/track">Track an existing order</ArrowLink>
          </div>
        </div>
      </section>

      <section className="section section--ivory section--tight">
        <div className="container">
          <ol className="how-steps">
            {steps.map(([n, t, c]) => (
              <li key={n} data-reveal>
                <span>{n}</span>
                <strong>{t}</strong>
                <p>{c}</p>
              </li>
            ))}
          </ol>
          <div className="filters" role="tablist" aria-label="Filter products">
            {productCategories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                className={`filter ${cat === c ? 'is-active' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {!products ? (
            <div className="page-loading"><Spinner /></div>
          ) : (
            <ul className="product-grid">
              {list.map((p) => <ProductCard key={p.id} p={p} />)}
            </ul>
          )}
          <p className="note">Availability, delivery charges and payment are confirmed directly with you on WhatsApp.</p>
        </div>
      </section>
    </div>
  )
}
