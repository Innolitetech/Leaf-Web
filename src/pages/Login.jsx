import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Eyebrow, Field, useSeo } from '../components/ui.jsx'
import { roleInfo, ROLES, STAFF_ROLES } from '../data/roles.js'
import { demoAccounts, DEMO_PASSWORD, isDemo } from '../lib/backend.js'
import { useAuth } from '../lib/store.jsx'

function RoleLogin({ role, showStaffBar = false }) {
  const info = roleInfo[role]
  const { user, signIn, signUp, signOut, resetPassword } = useAuth()
  const nav = useNavigate()
  const { state } = useLocation()
  const [mode, setMode] = useState('in')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const demo = demoAccounts.find((a) => a.role === role)
  useSeo({ title: role === 'user' ? 'Sign in' : `${info.label} sign in`, path: showStaffBar ? '/login' : `/login/${role}`, noindex: true })

  const destination = (r) => (STAFF_ROLES.includes(r) ? '/dashboard' : state?.from || '/account')

  useEffect(() => {
    if (user && user.role === role) nav(destination(user.role), { replace: true })
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const u = mode === 'up' ? await signUp(form) : await signIn(form.email, form.password)
      if (u.role !== role) {
        await signOut()
        throw new Error(
          `This is ${u.role === 'user' ? 'a Customer' : `an ${roleInfo[u.role]?.label || u.role}`} account. Use the ${roleInfo[u.role]?.label || 'matching'} sign-in portal.`,
        )
      }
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
            {!showStaffBar && <Link to="/login" className="arrow-link arrow-link--light">Customer sign in</Link>}
            <Eyebrow light>{info.portal}</Eyebrow>
            <h1 className="display display--light">
              {role === 'user' ? 'Sign in to Leaf.' : `${info.label} sign in.`}
            </h1>
            <p className="lede lede--light">{info.summary}</p>
            {!info.signup && (
              <p className="note note--light">
                Staff accounts are assigned by the Owner from Dashboard → Team after creating a standard account.
              </p>
            )}
            <div className="staff-links">
              <p className="staff-links__label">Staff portals</p>
              <div className="staff-links__row">
                {STAFF_ROLES.map((r) => (
                  <Link
                    key={r}
                    to={`/login/${r}`}
                    className={`staff-links__chip ${role === r ? 'is-active' : ''}`}
                  >
                    {roleInfo[r].label}
                  </Link>
                ))}
                {role !== 'user' && (
                  <Link to="/login/user" className="staff-links__chip">
                    Customer
                  </Link>
                )}
              </div>
            </div>
          </div>

          <form className="window window--form login__form" onSubmit={submit}>
            {info.signup && (
              <div className="tabs tabs--light" role="tablist">
                <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'is-active' : ''} onClick={() => setMode('in')}>
                  Sign in
                </button>
                <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'is-active' : ''} onClick={() => setMode('up')}>
                  Create account
                </button>
              </div>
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
                <input required type="password" minLength={6} value={form.password} onChange={set('password')} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
              </Field>
            </div>
            {msg && <p className={msg.tone === 'error' ? 'form-error' : 'form-ok'} role="alert">{msg.text}</p>}
            <button type="submit" className="btn btn--emerald btn--block btn--lg" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'up' ? 'Create account' : `Sign in${role === 'user' ? '' : ` as ${info.label}`}`}
            </button>
            {mode === 'in' && <button type="button" className="link-btn" onClick={forgot}>Forgot password?</button>}
            {isDemo && demo && (
              <div className="demo-creds">
                <strong>Demo credentials ({info.label})</strong>
                <span>{demo.email} · {DEMO_PASSWORD}</span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => (setMode('in'), setForm((f) => ({ ...f, email: demo.email, password: DEMO_PASSWORD })))}
                >
                  Fill credentials
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  )
}

export default function Login() {
  const { role } = useParams()
  if (!role) return <RoleLogin role="user" showStaffBar key="user" />
  if (!ROLES.includes(role)) return <Navigate to="/login" replace />
  return <RoleLogin role={role} showStaffBar={role === 'user'} key={role} />
}
