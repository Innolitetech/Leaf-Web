import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { backend } from './backend.js'
import { totals } from './orderUtils.js'

// ── Auth ─────────────────────────────────────────────────────
const AuthCtx = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = loading
  useEffect(() => backend.onAuthChange((u) => setUser(u || null)), [])
  const value = useMemo(() => ({
    user,
    loading: user === undefined,
    signIn: backend.signIn,
    signUp: backend.signUp,
    signInWithGoogle: backend.signInWithGoogle,
    signOut: backend.signOut,
    resetPassword: backend.resetPassword,
    updateProfile: backend.updateProfile,
  }), [user])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
export const useAuth = () => useContext(AuthCtx)

// ── Cart (kept in this browser) ──────────────────────────────
const CartCtx = createContext(null)
const CART_KEY = 'leaf.cart.v1'
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || []
    } catch {
      return []
    }
  })
  const [pulse, setPulse] = useState(0)
  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items])

  const add = useCallback((p, qty = 1) => {
    setItems((list) => {
      const found = list.find((i) => i.id === p.id)
      if (found) return list.map((i) => (i.id === p.id ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
      return [...list, { id: p.id, name: p.name, size: p.size, price: p.price, art: p.art, image: p.image || '', qty }]
    })
    setPulse((n) => n + 1)
  }, [])
  const setQty = useCallback((id, qty) => setItems((l) => (qty <= 0 ? l.filter((i) => i.id !== id) : l.map((i) => (i.id === id ? { ...i, qty: Math.min(10, qty) } : i)))), [])
  const remove = useCallback((id) => setItems((l) => l.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(() => ({ items, add, setQty, remove, clear, pulse, ...totals(items) }), [items, add, setQty, remove, clear, pulse])
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}
export const useCart = () => useContext(CartCtx)

// ── Live data hooks ──────────────────────────────────────────
function useLive(subscribe, deps) {
  const [data, setData] = useState(null)
  useEffect(() => subscribe(setData), deps) // eslint-disable-line react-hooks/exhaustive-deps
  return data
}
export const useProducts = (opts = {}) => useLive((cb) => backend.subscribeProducts(cb, opts), [opts.includeHidden])
export const useOrders = (scope = 'mine', uid) => useLive((cb) => backend.subscribeOrders(cb, { scope }), [scope, uid])
export const useMuhurtham = (all = false) => useLive((cb) => backend.subscribeMuhurtham(cb, { all }), [all])
export const useUsers = (enabled) => useLive((cb) => (enabled ? backend.subscribeUsers(cb) : (cb([]), () => {})), [enabled])
export const useSettings = () => useLive((cb) => backend.subscribeSettings(cb), []) || {}

// ── Toasts ───────────────────────────────────────────────────
const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const id = useRef(0)
  const push = useCallback((message, tone = 'ok') => {
    const t = { id: ++id.current, message, tone }
    setToasts((l) => [...l, t])
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== t.id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone}`}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)
