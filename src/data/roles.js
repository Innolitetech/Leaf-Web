// ─────────────────────────────────────────────────────────────
// Roles & order lifecycle — shared by the UI, the demo backend and
// (mirrored in) firestore.rules + functions/src/index.js.
// ─────────────────────────────────────────────────────────────

export const ROLES = ['owner', 'admin', 'packer', 'user']
export const STAFF_ROLES = ['owner', 'admin', 'packer']

/** Dedicated portal base path for each role after unified /login. */
export function portalPath(role) {
  if (role === 'owner') return '/owner'
  if (role === 'admin') return '/admin'
  if (role === 'packer') return '/packer'
  return '/user'
}

export function portalLabel(role) {
  if (role === 'owner') return 'Owner portal'
  if (role === 'admin') return 'Admin portal'
  if (role === 'packer') return 'Packing station'
  return 'User portal'
}

export const roleInfo = {
  owner: {
    label: 'Owner',
    code: 'R1',
    portal: 'Owner console',
    headline: 'Runs the business.',
    summary: 'Full control of Leaf online — orders, products, team, calendar and the WhatsApp line.',
    can: [
      'See every order, revenue figures and the full order history',
      'Confirm, cancel or move any order to any stage',
      'Add, edit, price, hide or remove the 10 shop products',
      'Invite staff and assign Admin or Packer roles (or revoke them)',
      'Publish Muhurtham dates and the store notice',
      'Set the WhatsApp number that receives new order alerts',
    ],
    cannot: [],
    signup: false,
  },
  admin: {
    label: 'Admin',
    code: 'R2',
    portal: 'Admin desk',
    headline: 'Runs the day.',
    summary: 'Handles incoming order requests, talks to customers on WhatsApp and keeps the catalogue accurate.',
    can: [
      'Receive new order requests and confirm or cancel them',
      'Move orders through packing, dispatch and delivery',
      'Update product prices, stock and visibility',
      'Publish and edit Muhurtham dates',
      'Add Packers to the team',
    ],
    cannot: ['Create or remove Admins or the Owner', 'Delete products or change the WhatsApp line'],
    signup: false,
  },
  packer: {
    label: 'Packer',
    code: 'R3',
    portal: 'Packing station',
    headline: 'Gets it out the door.',
    summary: 'Sees only confirmed orders, packs them and marks them ready and dispatched.',
    can: [
      'See the queue of confirmed orders with items and delivery address',
      'Mark an order as Packing, Packed and Dispatched',
      'Print a packing slip for each order',
    ],
    cannot: ['See revenue, change prices or products', 'Confirm or cancel orders', 'Manage the team'],
    signup: false,
  },
  user: {
    label: 'Customer',
    code: 'R4',
    portal: 'Customer account',
    headline: 'Shops with Leaf.',
    summary: 'Browse the shop, send order requests and follow each order until it reaches you.',
    can: [
      'Create an account with name, phone and email',
      'Add products to a bag and send an order request',
      'Get the order confirmed by Leaf on WhatsApp',
      'Track every order’s status live and cancel before confirmation',
    ],
    cannot: ['See other customers’ orders', 'Access the staff dashboard'],
    signup: true,
  },
}

// ── Order lifecycle ──────────────────────────────────────────
export const STATUSES = ['requested', 'confirmed', 'packing', 'packed', 'dispatched', 'delivered', 'cancelled']

export const statusInfo = {
  requested: { label: 'Requested', hint: 'Order request received — Leaf will confirm on WhatsApp.', tone: 'gold' },
  confirmed: { label: 'Confirmed', hint: 'Leaf confirmed your order. It is queued for packing.', tone: 'green' },
  packing: { label: 'Packing', hint: 'Your products are being packed.', tone: 'green' },
  packed: { label: 'Packed', hint: 'Packed and ready to leave the salon.', tone: 'green' },
  dispatched: { label: 'Dispatched', hint: 'On the way to you.', tone: 'green' },
  delivered: { label: 'Delivered', hint: 'Delivered. Thank you for shopping with Leaf.', tone: 'ivory' },
  cancelled: { label: 'Cancelled', hint: 'This order was cancelled.', tone: 'muted' },
}

/** Allowed next statuses per role, from a given status. */
const FLOW = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['packing', 'cancelled'],
  packing: ['packed'],
  packed: ['dispatched'],
  dispatched: ['delivered'],
  delivered: [],
  cancelled: [],
}
const PACKER_STEPS = { confirmed: ['packing'], packing: ['packed'], packed: ['dispatched'] }

export function nextStatuses(role, status) {
  if (role === 'owner') return STATUSES.filter((s) => s !== status)
  if (role === 'admin') return FLOW[status] || []
  if (role === 'packer') return PACKER_STEPS[status] || []
  if (role === 'user') return status === 'requested' ? ['cancelled'] : []
  return []
}

/** Which orders a role sees in the dashboard. */
export function visibleTo(role, order) {
  if (role === 'owner' || role === 'admin') return true
  if (role === 'packer') return ['confirmed', 'packing', 'packed', 'dispatched'].includes(order.status)
  return false
}

export const can = {
  manageProducts: (r) => r === 'owner' || r === 'admin',
  deleteProducts: (r) => r === 'owner',
  manageCalendar: (r) => r === 'owner' || r === 'admin',
  manageTeam: (r) => r === 'owner' || r === 'admin',
  assignable: (r) => (r === 'owner' ? ['admin', 'packer', 'user'] : r === 'admin' ? ['packer', 'user'] : []),
  seeRevenue: (r) => r === 'owner' || r === 'admin',
  settings: (r) => r === 'owner',
}
