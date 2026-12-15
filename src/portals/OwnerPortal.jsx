import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PortalShell from './PortalShell.jsx'
import { useAuth, useOrders, useProducts, useToast } from '../lib/store.jsx'
import { useSeo } from '../components/ui.jsx'
import Overview from '../dashboard/Overview.jsx'
import Orders from '../dashboard/Orders.jsx'
import Products from '../dashboard/Products.jsx'
import Announcements from '../dashboard/Announcements.jsx'
import Calendar from '../dashboard/Calendar.jsx'
import Team from '../dashboard/Team.jsx'
import Settings from '../dashboard/Settings.jsx'

function useNewOrderAlert(orders) {
  const toast = useToast()
  const seen = useRef(null)
  useEffect(() => {
    if (!orders) return
    const ids = new Set(orders.map((o) => o.id))
    if (seen.current) {
      const fresh = orders.filter((o) => !seen.current.has(o.id) && o.status === 'requested')
      fresh.forEach((o) => toast(`New order request ${o.code} · ${o.customer.name}`))
    }
    seen.current = ids
  }, [orders, toast])
}

/** Dedicated Owner Portal (/owner/*) — full business control. */
export default function OwnerPortal() {
  useSeo({ title: 'Owner portal', path: '/owner', noindex: true })
  const { user } = useAuth()
  const orders = useOrders('staff', user.uid)
  const products = useProducts({ includeHidden: true })
  useNewOrderAlert(orders)

  const pendingOrders = (orders || []).filter((o) => o.status === 'requested').length
  const lowStockCount = (products || []).filter((p) => (p.stock ?? 0) <= 5).length

  const navItems = [
    { to: '/owner', end: true, label: 'Overview', icon: 'M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-18v6h7V3h-7Z' },
    { to: '/owner/orders', label: 'Orders & tracking', badge: pendingOrders, icon: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2' },
    { to: '/owner/products', label: 'Products & stock', badge: lowStockCount, icon: 'M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0l9 5 9-5M12 13v8' },
    { to: '/owner/announcements', label: 'Announcements', icon: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0' },
    { to: '/owner/calendar', label: 'Muhurtham dates', icon: 'M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4' },
    { to: '/owner/team', label: 'Team & roles', icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 10a6 6 0 0 1 12 0m2-10a3 3 0 1 0 0-6m4 16a5 5 0 0 0-4-5' },
    { to: '/owner/settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.2-1.3L14.4 3h-4l-.4 2.4a7.6 7.6 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.6 7.6 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3Z' },
  ]

  return (
    <PortalShell portalName="Owner portal" roleLabel="Owner" roleTone="owner" navItems={navItems}>
      <Routes>
        <Route index element={<Overview orders={orders} products={products} basePath="/owner" portalTitle="Owner portal" />} />
        <Route path="orders" element={<Orders orders={orders} />} />
        <Route path="products" element={<Products />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="team" element={<Team />} />
        <Route path="settings" element={<Settings basePath="/owner" />} />
        <Route path="*" element={<Navigate to="/owner" replace />} />
      </Routes>
    </PortalShell>
  )
}
