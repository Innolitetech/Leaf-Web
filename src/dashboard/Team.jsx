import { useState } from 'react'
import { Field, Spinner } from '../components/ui.jsx'
import { can, roleInfo, ROLES } from '../data/roles.js'
import { backend } from '../lib/backend.js'
import { useAuth, useToast, useUsers } from '../lib/store.jsx'

/** Owner: assign Admin / Packer / Customer. Admin: assign Packer / Customer. */
export default function Team() {
  const { user } = useAuth()
  const toast = useToast()
  const users = useUsers(true)
  const assignable = can.assignable(user.role)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState(assignable[1] || assignable[0])
  const [busy, setBusy] = useState(false)

  const assign = async (e, target = email, r = role) => {
    e?.preventDefault()
    setBusy(true)
    try {
      await backend.setUserRole(target, r)
      toast(`${target} is now ${roleInfo[r].label}`)
      setEmail('')
    } catch (err) {
      toast(err.message, 'error')
    }
    setBusy(false)
  }

  const groups = ROLES.map((r) => [r, (users || []).filter((u) => u.role === r)])

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <h1>Team &amp; roles</h1>
        <p className="muted">Staff first create an account at /login, then you assign their role here. Once assigned, signing in at /login routes them automatically to their portal.</p>
      </div>
      <div className="dash-cols">
        <form className="dash-card" onSubmit={assign}>
          <header><h2>Assign a role</h2></header>
          <div className="form-grid">
            <Field label="Account email"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></Field>
            <Field label="Role">
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                {assignable.map((r) => <option key={r} value={r}>{roleInfo[r].label}</option>)}
              </select>
            </Field>
          </div>
          <p className="muted small">{roleInfo[role]?.summary}</p>
          <button className="btn btn--emerald" disabled={busy}>{busy ? 'Saving…' : 'Assign role'}</button>
        </form>
        <section className="dash-card">
          {!users ? <Spinner /> : groups.map(([r, list]) => (
            <div key={r} className="team-group">
              <h3><span className={`role-chip role-chip--${r}`}>{roleInfo[r].label}</span> <small className="muted">{list.length}</small></h3>
              <ul>
                {list.map((u) => (
                  <li key={u.uid}>
                    <span><strong>{u.name || '—'}</strong><small>{u.email}</small></span>
                    {u.uid !== user.uid && r !== 'owner' && (user.role === 'owner' || ['packer', 'user'].includes(r)) && (
                      <select aria-label={`Change role for ${u.email}`} value={r} onChange={(e) => assign(null, u.email, e.target.value)} disabled={busy}>
                        <option value={r}>{roleInfo[r].label}</option>
                        {assignable.filter((x) => x !== r).map((x) => <option key={x} value={x}>→ {roleInfo[x].label}</option>)}
                      </select>
                    )}
                  </li>
                ))}
                {!list.length && <li className="muted">None</li>}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
