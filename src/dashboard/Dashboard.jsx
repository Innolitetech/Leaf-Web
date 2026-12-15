import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import '../styles/dashboard.css'
import { useAuth, useOrders, useToast } from '../lib/store.jsx'
import { can, roleInfo } from '../data/roles.js'
import { isDemo } from '../lib/backend.js'
import { useSeo } from '../components/ui.jsx'
import { useScrollLock } from '../motion/SmoothScroll.jsx'
import Overview from './Overview.jsx'
import Orders from './Orders.jsx'
import Products from './Products.jsx'
import Calendar from './Calendar.jsx'
import Team from './Team.jsx'
import Settings from './Settings.jsx'

const ITEMS = [
  { to: '', label: 'Overview', show: () => true, icon: 'M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-18v6h7V3h-7Z' },
  { to: 'orders', label: 'Orders', show: () => true, icon: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2' },
  { to: 'products', label: 'Products', show: can.manageProducts, icon: 'M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0l9 5 9-5M12 13v8' },
  { to: 'calendar', label: 'Muhurtham', show: can.manageCalendar, icon: 'M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4' },
  { to: 'team', label: 'Team', show: can.manageTeam, icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 10a6 6 0 0 1 12 0m2-10a3 3 0 1 0 0-6m4 16a5 5 0 0 0-4-5' },
  { to: 'settings', label: 'Settings', show: can.settings, icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.2-1.3L14.4 3h-4l-.4 2.4a7.6 7.6 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.6 7.6 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3Z' },
]

/** Toast + soft chime when a new order request arrives while the dashboard is open. */
function useNewOrderAlert(orders) {
  const toast = useToast()
  const seen = useRef(null)
  useEffect(() => {
    if (!orders) return
    const ids = new Set(orders.map((o) => o.id))
    if (seen.current) {
      const fresh = orders.filter((o) => !seen.current.has(o.id) && o.status === 'requested')
      fresh.forEach((o) => toast(`New order request ${o.code} · ${o.customer.name}`))
      if (fresh.length) {
        try {
          const ctx = new AudioContext()
          const osc = ctx.createOscillator()
          const g = ctx.createGain()
          osc.frequency.value = 880
          g.gain.setValueAtTime(0.08, ctx.currentTime)
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
          osc.connect(g).connect(ctx.destination)
          osc.start()
          osc.stop(ctx.currentTime + 0.6)
        } catch {
          /* audio blocked */
        }
      }
    }
    seen.current = ids
  }, [orders, toast])
}

export default function Dashboard() {
  useSeo({ title: 'Dashboard', path: '/dashboard', noindex: true })
  const { user, signOut } = useAuth()
  const orders = useOrders('staff', user.uid)
  const [navOpen, setNavOpen] = useState(false)
  useNewOrderAlert(orders)
  useScrollLock(navOpen)

  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => e.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen])

  const info = roleInfo[user.role]
  const items = ITEMS.filter((i) => i.show(user.role))
  const pending = (orders || []).filter((o) => (user.role === 'packer' ? ['confirmed', 'packing'].includes(o.status) : o.status === 'requested')).length

  return (
    <div className={`dash dash--${user.role}`}>
      {navOpen && <div className="dash__backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
      <aside className={`dash__side ${navOpen ? 'is-open' : ''}`}>
        <div className="dash__side-head">
          <Link to="/" className="dash__brand">
            <img src="/leaf-logo-badge.svg" alt="" width="40" height="40" />
            <span>Leaf <small>{info.portal}</small></span>
          </Link>
          <button type="button" className="dash__side-close" onClick={() => setNavOpen(false)} aria-label="Close navigation">×</button>
        </div>
        <nav aria-label="Dashboard">
          <ul>
            {items.map((i) => (
              <li key={i.to}>
                <NavLink to={i.to ? `/dashboard/${i.to}` : '/dashboard'} end={!i.to} onClick={() => setNavOpen(false)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={i.icon} /></svg>
                  {i.label}
                  {i.to === 'orders' && pending > 0 && <span className="dash__count">{pending}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="dash__me">
          <span className={`role-chip role-chip--${user.role}`}>{info.label}</span>
          <strong>{user.name || user.email}</strong>
          <small>{user.email}</small>
          <div className="dash__me-actions">
            <Link to="/">View site</Link>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
          {isDemo && <small className="dash__demo">Demo mode · local browser storage</small>}
        </div>
      </aside>
      <div className="dash__main">
        <header className="dash__top">
          <button type="button" className="dash__burger" onClick={() => setNavOpen((o) => !o)} aria-label="Toggle navigation" aria-expanded={navOpen}>☰</button>
          <span className="dash__crumb">{info.portal}</span>
          <span className="dash__live"><i /> Live</span>
        </header>
        <Routes>
          <Route index element={<Overview orders={orders} />} />
          <Route path="orders" element={<Orders orders={orders} />} />
          {can.manageProducts(user.role) && <Route path="products" element={<Products />} />}
          {can.manageCalendar(user.role) && <Route path="calendar" element={<Calendar />} />}
          {can.manageTeam(user.role) && <Route path="team" element={<Team />} />}
          {can.settings(user.role) && <Route path="settings" element={<Settings />} />}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  )
}
