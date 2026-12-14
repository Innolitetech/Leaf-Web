import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import BorderTrail from '../components/BorderTrail.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, Field, useSeo } from '../components/ui.jsx'
import { roleInfo, ROLES, STAFF_ROLES } from '../data/roles.js'
import { demoAccounts, DEMO_PASSWORD, isDemo } from '../lib/backend.js'
import { useAuth } from '../lib/store.jsx'

const RoleGlyph = ({ role }) => {
  const d = {
    owner: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z',
    admin: 'M4 6h16M4 12h16M4 18h10M18 16l2 2 3-4',
    packer: 'M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0l9 5 9-5M12 13v8',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
  }[role]
  return (
    <svg viewBox="0 0 26 24" width="26" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function Portal() {
  useSeo({ title: 'Sign in', path: '/login', noindex: true })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--login">
      <section className="section section--forest section--first login-portal">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow light>Sign in</Eyebrow>
              <h1 className="display display--xl display--light" data-split>One Leaf, <em>four doors.</em></h1>
            </div>
            <p className="lede lede--light" data-reveal>Each role has its own sign-in and sees only what it needs. Customers can create an account; staff accounts are created and assigned by the Owner.</p>
          </div>
          <ul className="role-grid">
            {ROLES.map((r) => {
              const info = roleInfo[r]
              return (
                <li key={r} className={`role-card role-card--${r}`} data-reveal>
                  <BorderTrail size={110} duration={7 + ROLES.indexOf(r)} />
                  <div className="role-card__top">
                    <span className="role-card__glyph"><RoleGlyph role={r} /></span>
                    <span className="role-card__code">{info.code}</span>
                  </div>
                  <h2>{info.label}</h2>
                  <p className="role-card__headline">{info.headline}</p>
                  <p>{info.summary}</p>
                  <h3>Can</h3>
                  <ul className="ticks ticks--light">{info.can.map((c) => <li key={c}>{c}</li>)}</ul>
                  {info.cannot.length > 0 && (
                    <>
                      <h3>Can’t</h3>
                      <ul className="crosses">{info.cannot.map((c) => <li key={c}>{c}</li>)}</ul>
                    </>
                  )}
                  <Link className={`btn btn--block ${r === 'user' ? 'btn--gold' : 'btn--glass'}`} to={`/login/${r}`}>
                    {r === 'user' ? 'Customer sign in / sign up' : `${info.label} sign in`}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </div>
  )
}

function RoleLogin({ role }) {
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
  useSeo({ title: `${info.label} sign in`, path: `/login/${role}`, noindex: true })

  const destination = (r) => (STAFF_ROLES.includes(r) ? '/dashboard' : state?.from || '/account')

  // already signed in with the right role → go straight through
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
        throw new Error(`This is ${u.role === 'user' ? 'a Customer' : `an ${roleInfo[u.role]?.label || u.role}`} account. Please use the ${roleInfo[u.role]?.label || 'correct'} sign-in.`)
      }
      nav(destination(u.role), { replace: true })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
    setBusy(false)
  }
  const forgot = async () => {
    if (!form.email && !isDemo) return setMsg({ tone: 'error', text: 'Enter your email first, then tap “Forgot password”.' })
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
            <Link to="/login" className="arrow-link arrow-link--light">← All sign-in options</Link>
            <Eyebrow light>{info.portal}</Eyebrow>
            <h1 className="display display--light">{info.label} <em>sign in.</em></h1>
            <p className="lede lede--light">{info.summary}</p>
            <ul className="ticks ticks--light">{info.can.map((c) => <li key={c}>{c}</li>)}</ul>
            {!info.signup && <p className="note note--light">Staff accounts can’t be created here. Ask the Owner to create a customer account for you and assign the {info.label} role from Dashboard → Team.</p>}
          </div>
          <form className="window window--form login__form" onSubmit={submit}>
            <BorderTrail size={130} duration={8} />
            {info.signup && (
              <div className="tabs tabs--light" role="tablist">
                <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'is-active' : ''} onClick={() => setMode('in')}>Sign in</button>
                <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'is-active' : ''} onClick={() => setMode('up')}>Create account</button>
              </div>
            )}
            <div className="form-grid">
              {mode === 'up' && (
                <>
                  <Field label="Full name"><input required value={form.name} onChange={set('name')} autoComplete="name" /></Field>
                  <Field label="WhatsApp number"><input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="10-digit mobile number" /></Field>
                </>
              )}
              <Field label="Email"><input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
              <Field label="Password"><input required type="password" minLength={6} value={form.password} onChange={set('password')} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></Field>
            </div>
            {msg && <p className={msg.tone === 'error' ? 'form-error' : 'form-ok'} role="alert">{msg.text}</p>}
            <button className="btn btn--emerald btn--block btn--lg" disabled={busy}>{busy ? 'Please wait…' : mode === 'up' ? 'Create account' : `Sign in as ${info.label}`}</button>
            {mode === 'in' && <button type="button" className="link-btn" onClick={forgot}>Forgot password?</button>}
            {isDemo && demo && (
              <div className="demo-creds">
                <strong>Demo mode</strong>
                <span>{demo.email} · {DEMO_PASSWORD}</span>
                <button type="button" className="link-btn" onClick={() => (setMode('in'), setForm((f) => ({ ...f, email: demo.email, password: DEMO_PASSWORD })))}>Fill demo credentials</button>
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
  if (!role) return <Portal />
  if (!ROLES.includes(role)) return <Navigate to="/login" replace />
  return <RoleLogin role={role} key={role} />
}
