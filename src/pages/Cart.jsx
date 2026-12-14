import { Link, useNavigate } from 'react-router-dom'
import { Eyebrow, ProductMedia, useSeo } from '../components/ui.jsx'
import BorderTrail from '../components/BorderTrail.jsx'
import { inr } from '../data/products.js'
import { useAuth, useCart } from '../lib/store.jsx'

export default function Cart() {
  useSeo({ title: 'Your bag', path: '/cart', noindex: true })
  const { items, setQty, remove, subtotal, count } = useCart()
  const { user } = useAuth()
  const nav = useNavigate()

  return (
    <div className="page page--cart">
      <section className="section section--ivory section--first">
        <div className="container">
          <Eyebrow>Your bag</Eyebrow>
          <h1 className="display">{count ? <>Almost <em>yours.</em></> : <>Your bag is <em>empty.</em></>}</h1>
          {!count ? (
            <div className="empty">
              <p className="lede">Explore Leaf’s salon-care essentials and add a few favourites.</p>
              <Link className="btn btn--emerald" to="/shop">Browse the shop</Link>
            </div>
          ) : (
            <div className="cart">
              <ul className="cart__list">
                {items.map((i) => (
                  <li key={i.id} className="cart-line">
                    <Link to={`/shop/${i.id}`} className="cart-line__media"><ProductMedia product={i} /></Link>
                    <div className="cart-line__info">
                      <Link to={`/shop/${i.id}`}><strong>{i.name}</strong></Link>
                      <small>{i.size} · {inr(i.price)}</small>
                      <button className="link-btn" onClick={() => remove(i.id)}>Remove</button>
                    </div>
                    <div className="qty qty--sm">
                      <button onClick={() => setQty(i.id, i.qty - 1)} aria-label={`Decrease ${i.name}`}>−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.id, i.qty + 1)} aria-label={`Increase ${i.name}`}>+</button>
                    </div>
                    <span className="cart-line__total">{inr(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <aside className="summary window window--dark">
                <BorderTrail size={110} duration={8} />
                <h2>Order summary</h2>
                <dl>
                  <div><dt>Items</dt><dd>{count}</dd></div>
                  <div><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
                  <div><dt>Delivery</dt><dd>Confirmed on WhatsApp</dd></div>
                </dl>
                <button className="btn btn--gold btn--block btn--lg" onClick={() => nav(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}>
                  {user ? 'Continue to order request' : 'Sign in to order'}
                </button>
                <p className="summary__fine">No payment is taken online. Leaf confirms availability, delivery charges and payment with you on WhatsApp.</p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
