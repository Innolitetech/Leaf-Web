import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eyebrow, Field, useSeo } from '../components/ui.jsx'
import { portalPath, roleInfo, STAFF_ROLES } from '../data/roles.js'
import { demoAccounts, DEMO_PASSWORD, isDemo } from '../lib/backend.js'
import { useAuth } from '../lib/store.jsx'

/**
 * Unified sign-in and account creation.
 * Every account — customer, owner, admin or packer — signs in here and is routed
 * automatically according to the role assigned in the database.
 */
export default function Login() {
  useSeo({ title: 'Sign in', path: '/login', noindex: true })
  const { user, signIn, signUp, resetPassword } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const [mode, setMode] = useState('in')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const destination = (role) => (STAFF_ROLES.includes(role) ? portalPath(role) : state?.from || '/user')

  useEffect(() => {
    if (user) nav(destination(user.role), { replace: true })
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const u = mode === 'up' ? await signUp(form) : await signIn(form.email, form.password)
      nav(destination(u.role), { replace: true })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
    setBusy(false)
  }

  const forgot = async () => {
    if (!form.email && !isDemo) return setMsg({ tone: 'error', text: 'Enter your email first, then select “Forgot password”.' })
    try {
      setMsg({ tone: 'ok', text: await resetPassword(form.email) })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
  }

  return (
    <div className="page page--login">
      <section className="section section--forest section--first">
        <div className="container login">
          <div className="login__info">
            <Eyebrow light>Account</Eyebrow>
            <h1 className="display display--light">Sign in to Leaf.</h1>
            <p className="lede lede--light">
              Sign in with your email and password to manage your orders, place shop requests, or open your workspace automatically based on your assigned role.
            </p>
          </div>

          <form className="window window--form login__form" onSubmit={submit}>
            <div className="tabs tabs--light" role="tablist">
              <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'is-active' : ''} onClick={() => setMode('in')}>
                Sign in
              </button>
              <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'is-active' : ''} onClick={() => setMode('up')}>
                Create account
              </button>
            </div>
            <div className="form-grid">
              {mode === 'up' && (
                <>
                  <Field label="Full name">
                    <input required value={form.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
                  </Field>
                  <Field label="WhatsApp number">
                    <input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="10-digit mobile number" />
                  </Field>
                </>
              )}
              <Field label="Email">
                <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" />
              </Field>
              <Field label="Password">
                <input
                  required
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
                />
              </Field>
            </div>
            {msg && <p className={msg.tone === 'error' ? 'form-error' : 'form-ok'} role="alert">{msg.text}</p>}
            <button type="submit" className="btn btn--emerald btn--block btn--lg" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'up' ? 'Create account' : 'Sign in'}
            </button>
            {mode === 'in' && <button type="button" className="link-btn" onClick={forgot}>Forgot password?</button>}
            {isDemo && (
              <div className="demo-creds">
                <strong>Demo accounts (password: {DEMO_PASSWORD})</strong>
                <div className="demo-creds__pills">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.role}
                      type="button"
                      className="demo-creds__pill"
                      onClick={() => (setMode('in'), setForm((f) => ({ ...f, email: acc.email, password: DEMO_PASSWORD })))}
                    >
                      {roleInfo[acc.role]?.label || acc.role}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}
