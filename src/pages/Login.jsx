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
  const { user, signIn, signUp, signInWithGoogle, resetPassword } = useAuth()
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

  const google = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const u = await signInWithGoogle()
      if (u) nav(destination(u.role), { replace: true })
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
              Sign in with Google or your email to manage your orders, place shop requests, or open your workspace automatically based on your assigned role.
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
            {!isDemo && (
              <>
                <button type="button" className="btn btn--ghost-dark btn--block btn--lg login__google" onClick={google} disabled={busy}>
                  <GoogleMark />
                  Continue with Google
                </button>
                <p className="login__divider"><span>or {mode === 'up' ? 'create an account' : 'sign in'} with email</span></p>
              </>
            )}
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

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}
