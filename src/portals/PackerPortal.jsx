import { Navigate, Route, Routes } from 'react-router-dom'
import PortalShell from './PortalShell.jsx'
import { useAuth, useOrders } from '../lib/store.jsx'
import { useSeo } from '../components/ui.jsx'
import Overview from '../dashboard/Overview.jsx'
import Orders from '../dashboard/Orders.jsx'

/** Dedicated Packing Station (/packer/*) — fulfillment queue without pricing. */
export default function PackerPortal() {
  useSeo({ title: 'Packing station', path: '/packer', noindex: true })
  const { user } = useAuth()
  const orders = useOrders('staff', user.uid)

  const queueCount = (orders || []).filter((o) => ['confirmed', 'packing'].includes(o.status)).length

  const navItems = [
    { to: '/packer', end: true, label: 'Overview', icon: 'M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7v-9h-7v9Zm0-18v6h7V3h-7Z' },
    { to: '/packer/orders', label: 'Packing queue', badge: queueCount, icon: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2' },
  ]

  return (
    <PortalShell portalName="Packing station" roleLabel="Packer" roleTone="packer" navItems={navItems}>
      <Routes>
        <Route index element={<Overview orders={orders} basePath="/packer" portalTitle="Packing station" />} />
        <Route path="orders" element={<Orders orders={orders} />} />
        <Route path="*" element={<Navigate to="/packer" replace />} />
      </Routes>
    </PortalShell>
  )
}
