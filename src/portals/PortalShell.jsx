import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import '../styles/dashboard.css'
import { useAuth } from '../lib/store.jsx'
import { isDemo } from '../lib/backend.js'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

/**
 * Shared accessible workspace shell for Owner Portal, Admin Portal,
 * Packing Station and User Portal.
 */
export default function PortalShell({
  portalName,
  roleLabel,
  roleTone,
  navItems,
  liveLabel = 'Live',
  children,
}) {
  const { user, signOut } = useAuth()
  const [navOpen, setNavOpen] = useState(false)
  useScrollLock(navOpen)

  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => e.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen])

  return (
    <div className={`dash dash--${roleTone}`}>
      {navOpen && <div className="dash__backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
      <aside className={`dash__side ${navOpen ? 'is-open' : ''}`}>
        <div className="dash__side-head">
          <Link to="/" className="dash__brand">
            <img src="/leaf-logo-badge.svg" alt="" width="40" height="40" />
            <span>Leaf <small>{portalName}</small></span>
          </Link>
          <button
            type="button"
            className="dash__side-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
          >
            ×
          </button>
        </div>

        <nav aria-label={portalName}>
          <ul>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} onClick={() => setNavOpen(false)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                    <path d={item.icon} />
                  </svg>
                  {item.label}
                  {item.badge > 0 && <span className="dash__count">{item.badge}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="dash__me">
          <span className={`role-chip role-chip--${roleTone}`}>{roleLabel}</span>
          <strong>{user?.name || user?.email}</strong>
          <small>{user?.email}</small>
          <div className="dash__me-actions">
            <Link to="/">View website</Link>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
          {isDemo && <small className="dash__demo">Demo preview · saved in this browser</small>}
        </div>
      </aside>

      <div className="dash__main">
        <header className="dash__top">
          <button
            type="button"
            className="dash__burger"
            onClick={() => setNavOpen((o) => !o)}
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
          >
            ☰
          </button>
          <span className="dash__crumb">{portalName}</span>
          <span className="dash__live"><i /> {liveLabel}</span>
        </header>
        {children}
      </div>
    </div>
  )
}
