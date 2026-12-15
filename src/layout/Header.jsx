import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { nav } from '../data/site.js'
import { useAuth, useCart } from '../lib/store.jsx'
import { STAFF_ROLES } from '../data/roles.js'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

const Icon = ({ d, ...p }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d={d} />
  </svg>
)
const I = {
  down: 'm6 9 6 6 6-6',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  bag: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
}

const isNavMatch = (item, pathname) => {
  if (item.to === '/') return pathname === '/'
  if (item.match) return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`))
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

export default function Header() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { count, pulse } = useCart()
  const [open, setOpen] = useState(null)
  const [hover, setHover] = useState(null)
  const [mobile, setMobile] = useState(false)
  const [sub, setSub] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 })
  const listRef = useRef(null)
  const timer = useRef(null)
  const bagRef = useRef(null)
  useScrollLock(mobile)

  useEffect(() => {
    setOpen(null)
    setHover(null)
    setMobile(false)
    setSub(null)
  }, [pathname])

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > 320 && y > last + 4 && !mobile)
      if (y < last - 4 || y <= 40) setHidden(false)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [mobile])

  useEffect(() => {
    const sync = () => {
      const items = [...(listRef.current?.querySelectorAll(':scope > li:not(.pill-nav__indicator)') || [])]
      const activeIdx = nav.findIndex((n) => isNavMatch(n, pathname))
      const idx = hover != null ? hover : open != null ? open : activeIdx
      const el = items[idx]
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1 })
      else setIndicator((v) => ({ ...v, opacity: 0 }))
    }
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [hover, open, pathname])

  useEffect(() => {
    if (!pulse || !bagRef.current) return
    bagRef.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], {
      duration: 380,
      easing: 'cubic-bezier(.2,.9,.2,1)',
    })
  }, [pulse])

  useEffect(() => {
    const key = (e) => e.key === 'Escape' && (setOpen(null), setMobile(false), setSub(null))
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const enter = (i) => {
    clearTimeout(timer.current)
    setHover(i)
    setOpen(nav[i].children ? i : null)
  }
  const leave = () => {
    setHover(null)
    timer.current = setTimeout(() => setOpen(null), 180)
  }

  const accountTo = user ? (STAFF_ROLES.includes(user.role) ? '/dashboard' : '/account') : '/login'
  const accountLabel = user ? (STAFF_ROLES.includes(user.role) ? 'Dashboard' : 'Account') : 'Sign in'

  return (
    <>
      {mobile && <div className="nav-backdrop" onClick={() => (setMobile(false), setSub(null))} />}
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${hidden ? 'is-hidden' : ''}`}>
        <div className="site-header__bar">
          <Link to="/" className="brand" aria-label="Leaf Professional Salon & Spa home">
            <img src="/leaf-logo-badge.svg" alt="" className="brand__badge" width="44" height="44" />
            <span className="brand__word">
              <strong>LEAF</strong>
              <small>Salon &amp; Spa · Madurai</small>
            </span>
          </Link>

          <nav className="pill-nav" aria-label="Main navigation">
            <ul ref={listRef} className="pill-nav__list" onMouseLeave={leave}>
              <li className="pill-nav__indicator" style={indicator} aria-hidden="true" role="presentation" />
              {nav.map((item, i) => {
                const matched = isNavMatch(item, pathname)
                return (
                  <li key={item.label} onMouseEnter={() => enter(i)}>
                    {item.children ? (
                      <button
                        type="button"
                        className={`pill-nav__control ${matched ? 'active' : ''}`}
                        aria-expanded={open === i}
                        onClick={() => setOpen(open === i ? null : i)}
                        onFocus={() => enter(i)}
                      >
                        {item.label}
                        <Icon d={I.down} className={`chev ${open === i ? 'is-open' : ''}`} width="15" height="15" />
                      </button>
                    ) : (
                      <NavLink className="pill-nav__control" to={item.to} end={item.to === '/'}>
                        {item.label}
                      </NavLink>
                    )}
                    {item.children && (
                      <div className={`pill-nav__bridge ${open === i ? 'is-open' : ''}`} onMouseEnter={() => clearTimeout(timer.current)}>
                        <ul className="pill-nav__dropdown">
                          {item.children.map((c) => (
                            <li key={c.to + c.label}>
                              <Link to={c.to} onClick={() => setOpen(null)}>{c.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="site-header__actions">
            <Link to="/cart" className="icon-btn bag-btn" aria-label={`Your bag, ${count} item${count === 1 ? '' : 's'}`} ref={bagRef}>
              <Icon d={I.bag} />
              {count > 0 && <span className="bag-btn__count">{count}</span>}
            </Link>
            <Link to={accountTo} className="icon-btn account-btn" aria-label={accountLabel} title={accountLabel}>
              <Icon d={I.user} />
            </Link>
            <Link to="/contact" className="btn btn--gold btn--pill site-header__cta">Enquire</Link>
            <button
              type="button"
              className={`menu-toggle ${mobile ? 'is-active' : ''}`}
              aria-label={mobile ? 'Close menu' : 'Open menu'}
              aria-expanded={mobile}
              aria-controls="mobile-nav"
              onClick={() => (mobile ? (setMobile(false), setSub(null)) : setMobile(true))}
            >
              <span className="menu-toggle__bars"><i /><i /></span>
            </button>
          </div>
        </div>

        {mobile && (
          <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" data-lenis-prevent>
            <div className={`mobile-nav__main ${sub != null ? 'is-behind' : ''}`}>
              <ul>
                {nav.map((item, i) => (
                  <li key={item.label}>
                    {item.children ? (
                      <button type="button" onClick={() => setSub(i)}>
                        {item.label}
                        <Icon d={I.right} />
                      </button>
                    ) : (
                      <Link to={item.to} onClick={() => setMobile(false)}>{item.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mobile-nav__foot">
                <Link to={accountTo} className="btn btn--ghost-dark" onClick={() => setMobile(false)}>{accountLabel}</Link>
                <Link to="/contact" className="btn btn--gold" onClick={() => setMobile(false)}>Enquire</Link>
              </div>
            </div>
            {sub != null && (
              <div className="mobile-nav__sub" key={sub}>
                <button type="button" className="mobile-nav__back" onClick={() => setSub(null)}>
                  <Icon d={I.left} />
                  {nav[sub].label}
                </button>
                <ul>
                  {nav[sub].children.map((c) => (
                    <li key={c.to + c.label}>
                      <Link to={c.to} onClick={() => (setMobile(false), setSub(null))}>{c.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        )}
      </header>
    </>
  )
}
