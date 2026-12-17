import { useState } from 'react'
import { Field, Spinner } from '../components/ui.jsx'
import { backend } from '../lib/backend.js'
import { useMuhurtham, useToast } from '../lib/store.jsx'

/** Owner/Admin: publish the Leaf-approved Muhurtham dates shown on /muhurtham. */
export default function Calendar() {
  const dates = useMuhurtham(true)
  const toast = useToast()
  const [form, setForm] = useState({ date: '', label: 'Muhurtham', note: '', status: '', published: true })
  const run = async (fn, ok) => {
    try {
      await fn()
      ok && toast(ok)
    } catch (e) {
      toast(e.message, 'error')
    }
  }
  const add = (e) => {
    e.preventDefault()
    run(() => backend.saveMuhurtham(form), `${form.date} added`).then(() => setForm((f) => ({ ...f, date: '', note: '' })))
  }

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <h1>Muhurtham calendar</h1>
        <p className="muted">Dates you publish here appear on the public calendar (showing 2027). Verify each date against the approved Tamil Muhurtham / Panchangam list before publishing. No bookings are taken from it.</p>
      </div>
      <div className="dash-cols">
        <form className="dash-card" onSubmit={add}>
          <header><h2>Add a date</h2></header>
          <div className="form-grid">
            <Field label="Date"><input type="date" required value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></Field>
            <Field label="Label"><input required value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} placeholder="Muhurtham · Valarpirai" /></Field>
            <Field label="Note (optional)"><input value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="Morning muhurtham" /></Field>
            <Field label="Mark as">
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                <option value="">Regular date</option>
                <option value="peak">Peak — highlight</option>
                <option value="booked">Fully booked / unavailable</option>
              </select>
            </Field>
            <label className="check"><input type="checkbox" checked={form.published} onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))} /> Publish now</label>
          </div>
          <button className="btn btn--emerald">Add date</button>
        </form>
        <section className="dash-card dash-card--flush">
          {!dates ? <div className="page-loading"><Spinner /></div> : (
            <table className="orders-table">
              <thead><tr><th>Date</th><th>Label</th><th>Mark as</th><th>Published</th><th /></tr></thead>
              <tbody>
                {dates.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</strong></td>
                    <td>{d.label}<small>{d.note}</small></td>
                    <td>
                      <select value={d.status || ''} onChange={(e) => run(() => backend.saveMuhurtham({ ...d, status: e.target.value }))} aria-label="Mark date as">
                        <option value="">Regular</option>
                        <option value="peak">Peak</option>
                        <option value="booked">Booked</option>
                      </select>
                    </td>
                    <td><label className="switch"><input type="checkbox" checked={d.published} onChange={(e) => run(() => backend.saveMuhurtham({ ...d, published: e.target.checked }))} /><span /></label></td>
                    <td><button className="link-btn link-btn--danger" onClick={() => confirm('Remove this date?') && run(() => backend.deleteMuhurtham(d.id), 'Date removed')}>Remove</button></td>
                  </tr>
                ))}
                {!dates.length && <tr><td colSpan="5" className="muted">No dates yet.</td></tr>}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  )
}
