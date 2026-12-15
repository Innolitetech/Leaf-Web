import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { nav } from '../data/site.js'
import { useAuth, useCart } from '../lib/store.jsx'
import { STAFF_ROLES } from '../data/roles.js'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

const Icon = ({ d, size = 18, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d={d} />
  </svg>
)

const I = {
  down: 'm6 9 6 6 6-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  bag: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
}

const isNavMatch = (item, pathname) => {
  if (item.to === '/') return pathname === '/'
  if (item.match) return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`))
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

/**
 * Floating dock navbar that lifts smoothly on scroll (inspired by React Bits Pro Navbar 12),
 * tailored to Leaf's dark botanical forest, antique gold and ivory palette.
 */
export default function Header() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { count, pulse } = useCart()
  const [open, setOpen] = useState(null)
  const [hover, setHover] = useState(null)
  const [mobile, setMobile] = useState(false)
  const [mobileSub, setMobileSub] = useState(null)
  const [lifted, setLifted] = useState(false)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 })
  const listRef = useRef(null)
  const timer = useRef(null)
  const bagRef = useRef(null)
  useScrollLock(mobile)

  // Close menus on route change
  useEffect(() => {
    setOpen(null)
    setHover(null)
    setMobile(false)
    setMobileSub(null)
  }, [pathname])

  // Lift on scroll (always accessible, never hides away)
  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Sliding rounded-rectangle active/hover indicator
  useEffect(() => {
    const sync = () => {
      const items = [...(listRef.current?.querySelectorAll(':scope > li:not(.float-nav__indicator)') || [])]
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

  // Subtle bag bump when items are added
  useEffect(() => {
    if (!pulse || !bagRef.current) return
    bagRef.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], {
      duration: 360,
      easing: 'cubic-bezier(.2,.9,.2,1)',
    })
  }, [pulse])

  // Escape closes dropdowns and mobile sheet
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setMobile(false)
        setMobileSub(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const enter = (i) => {
    clearTimeout(timer.current)
    setHover(i)
    setOpen(nav[i].children ? i : null)
  }
  const leave = () => {
    setHover(null)
    timer.current = setTimeout(() => setOpen(null), 160)
  }

  const accountTo = user ? (STAFF_ROLES.includes(user.role) ? '/dashboard' : '/account') : '/login'
  const accountLabel = user ? (STAFF_ROLES.includes(user.role) ? 'Dashboard' : 'Account') : 'Sign in'

  return (
    <>
      {mobile && <div className="nav-backdrop" onClick={() => (setMobile(false), setMobileSub(null))} aria-hidden="true" />}
      <header className={`float-header ${lifted ? 'is-lifted' : ''} ${mobile ? 'is-menu-open' : ''}`}>
        <div className="float-dock">
          {/* Compact bar row */}
          <div className="float-dock__row">
            <Link to="/" className="float-brand" aria-label="Leaf Professional Salon & Spa home">
              <span className="float-brand__mark">
                <img src="/leaf-logo-badge.svg" alt="" width="30" height="30" />
              </span>
              <span className="float-brand__name">Leaf</span>
            </Link>

            <nav className="float-nav" aria-label="Main navigation">
              <ul ref={listRef} className="float-nav__list" onMouseLeave={leave}>
                <li className="float-nav__indicator" style={indicator} aria-hidden="true" role="presentation" />
                {nav.map((item, i) => {
                  const matched = isNavMatch(item, pathname)
                  return (
                    <li key={item.label} onMouseEnter={() => enter(i)}>
                      {item.children ? (
                        <button
                          type="button"
                          className={`float-nav__item ${matched ? 'is-active' : ''}`}
                          aria-expanded={open === i}
                          onClick={() => setOpen(open === i ? null : i)}
                          onFocus={() => enter(i)}
                        >
                          {item.label}
                          <Icon d={I.down} size={14} className={`chev ${open === i ? 'is-open' : ''}`} />
                        </button>
                      ) : (
                        <NavLink className={({ isActive }) => `float-nav__item ${isActive ? 'is-active' : ''}`} to={item.to} end={item.to === '/'}>
                          {item.label}
                        </NavLink>
                      )}
                      {item.children && (
                        <div className={`float-nav__bridge ${open === i ? 'is-open' : ''}`} onMouseEnter={() => clearTimeout(timer.current)}>
                          <ul className="float-nav__dropdown">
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

            <div className="float-actions">
              <Link to="/cart" className="float-icon-btn" aria-label={`Your bag, ${count} item${count === 1 ? '' : 's'}`} ref={bagRef}>
                <Icon d={I.bag} size={17} />
                {count > 0 && <span className="bag-btn__count">{count}</span>}
              </Link>
              <Link to={accountTo} className="float-icon-btn float-icon-btn--account" aria-label={accountLabel} title={accountLabel}>
                <Icon d={I.user} size={17} />
              </Link>
              <Link to="/contact" className="float-cta">Enquire</Link>
              <button
                type="button"
                className="float-menu-btn"
                aria-label={mobile ? 'Close menu' : 'Open menu'}
                aria-expanded={mobile}
                aria-controls="mobile-nav"
                onClick={() => setMobile((m) => !m)}
              >
                <Icon d={mobile ? I.close : I.menu} size={19} />
              </button>
            </div>
          </div>

          {/* Mobile inline expanding drawer card (Navbar 12 pattern) */}
          {mobile && (
            <nav id="mobile-nav" className="float-mobile" aria-label="Mobile navigation" data-lenis-prevent>
              <ul className="float-mobile__list">
                {nav.map((item, i) => {
                  const expanded = mobileSub === i
                  return (
                    <li key={item.label} className={expanded ? 'is-expanded' : ''}>
                      {item.children ? (
                        <>
                          <button
                            type="button"
                            className={`float-mobile__link ${isNavMatch(item, pathname) ? 'is-active' : ''}`}
                            aria-expanded={expanded}
                            onClick={() => setMobileSub(expanded ? null : i)}
                          >
                            <span>{item.label}</span>
                            <Icon d={I.down} size={15} className={`chev ${expanded ? 'is-open' : ''}`} />
                          </button>
                          {expanded && (
                            <ul className="float-mobile__sub">
                              {item.children.map((c) => (
                                <li key={c.to + c.label}>
                                  <Link to={c.to} onClick={() => setMobile(false)}>{c.label}</Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </>
                      ) : (
                        <NavLink
                          to={item.to}
                          end={item.to === '/'}
                          className={({ isActive }) => `float-mobile__link ${isActive ? 'is-active' : ''}`}
                          onClick={() => setMobile(false)}
                        >
                          {item.label}
                        </NavLink>
                      )}
                    </li>
                  )
                })}
              </ul>
              <div className="float-mobile__actions">
                <Link to="/contact" className="float-cta float-cta--block" onClick={() => setMobile(false)}>
                  Enquire now
                </Link>
                <Link to={accountTo} className="float-mobile__secondary" onClick={() => setMobile(false)}>
                  {accountLabel}
                </Link>
              </div>
            </nav>
          )}
        </div>
      </header>
    </>
  )
}
