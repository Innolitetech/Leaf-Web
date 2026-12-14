// Server copy of the order rules in src/data/roles.js.
// Cloud Functions deploy only this folder, so the rules are duplicated here —
// keep the two files in step when you change who can do what.

export const STATUSES = ['requested', 'confirmed', 'packing', 'packed', 'dispatched', 'delivered', 'cancelled']
export const STAFF = ['owner', 'admin', 'packer']
export const PACKER_VISIBLE = ['confirmed', 'packing', 'packed', 'dispatched']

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

export const assignable = (r) => (r === 'owner' ? ['admin', 'packer', 'user'] : r === 'admin' ? ['packer', 'user'] : [])

export const STATUS_COPY = {
  requested: 'received — Leaf will confirm it shortly',
  confirmed: 'confirmed by Leaf',
  packing: 'being packed',
  packed: 'packed and ready to dispatch',
  dispatched: 'on its way',
  delivered: 'delivered — thank you for choosing Leaf',
  cancelled: 'cancelled',
}
