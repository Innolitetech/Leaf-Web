import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { ProductMedia, Spinner, useSeo } from '../components/ui.jsx'
import { inr } from '../data/products.js'
import { useCart, useProducts, useToast } from '../lib/store.jsx'
import { ProductCard } from './Shop.jsx'
import NotFound from './NotFound.jsx'

export default function Product() {
  const { id } = useParams()
  const products = useProducts()
  const p = products?.find((x) => x.id === id)
  const { add } = useCart()
  const toast = useToast()
  const nav = useNavigate()
  const [qty, setQty] = useState(1)
  useSeo({
    title: p?.name || 'Product',
    description: p ? `${p.name} (${p.size}) — ${p.tagline} Order from Leaf Professional Salon & Spa, Madurai.` : undefined,
    path: `/shop/${id}`,
  })
  const page = usePageMotion([p?.id])

  if (!products) return <div className="page-loading"><Spinner /></div>
  if (!p) return <NotFound />
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 3)

  return (
    <div ref={page} className="page page--product">
      <section className="section section--ivory pdp">
        <div className="container pdp__grid">
          <div className="pdp__media" data-reveal>
            <ProductMedia product={p} />
          </div>
          <div className="pdp__info">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/shop">Shop</Link> / <span>{p.category}</span>
            </nav>
            <h1 className="display" data-split>{p.name}</h1>
            <p className="pdp__tag" data-reveal>{p.tagline}</p>
            <p className="pdp__price" data-reveal>{inr(p.price)} <small>{p.size}</small></p>
            <p className="lede" data-reveal>{p.description}</p>
            <ul className="ticks" data-reveal>
              {p.highlights?.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <div className="pdp__buy window window--form" data-reveal>
              <div className="pdp__buy-row">
                <div className="qty" aria-label="Quantity">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(10, p.stock || 1, q + 1))} aria-label="Increase quantity">+</button>
                </div>
                <button
                  type="button"
                  className="btn btn--emerald btn--lg pdp__add"
                  disabled={!p.stock}
                  onClick={() => (add(p, qty), toast(`${qty} × ${p.name} added to your bag`))}
                >
                  {p.stock ? 'Add to bag' : 'Sold out'}
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--lg pdp__now"
                  disabled={!p.stock}
                  onClick={() => (add(p, qty), nav('/cart'))}
                >
                  Order now
                </button>
              </div>
              <p className="pdp__fine">No online payment — Leaf confirms availability, delivery and payment with you on WhatsApp.</p>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section--ivory-deep">
          <div className="container">
            <h2 className="display display--sm">You may also like</h2>
            <ul className="product-grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</ul>
          </div>
        </section>
      )}
    </div>
  )
}
