import { useEffect, useState } from 'react'
import { Field } from '../components/ui.jsx'
import { backend, isDemo } from '../lib/backend.js'
import { useSettings, useToast } from '../lib/store.jsx'

/** Owner only: the WhatsApp line and the site-wide notice. */
export default function Settings() {
  const settings = useSettings()
  const toast = useToast()
  const [form, setForm] = useState({ whatsappNumber: '', notice: '' })
  useEffect(() => setForm({ whatsappNumber: settings.whatsappNumber || '', notice: settings.notice || '' }), [settings.whatsappNumber, settings.notice])

  const save = async (e) => {
    e.preventDefault()
    try {
      await backend.saveSettings({ whatsappNumber: form.whatsappNumber.replace(/\D/g, ''), notice: form.notice.trim() })
      toast('Settings saved')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-hello"><h1>Settings</h1></div>
      <div className="dash-cols">
        <form className="dash-card" onSubmit={save}>
          <header><h2>WhatsApp &amp; notice</h2></header>
          <div className="form-grid">
            <Field label="Leaf WhatsApp number" hint="International format, digits only — e.g. 919876543210. Customers’ “Send on WhatsApp” buttons and the bot’s owner alerts go here.">
              <input inputMode="numeric" value={form.whatsappNumber} onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))} placeholder="91XXXXXXXXXX" />
            </Field>
            <Field label="Store notice" hint="Shown as a thin bar across the top of the site. Leave empty to hide.">
              <input value={form.notice} onChange={(e) => setForm((f) => ({ ...f, notice: e.target.value }))} placeholder="Deliveries resume on Monday after Pongal." />
            </Field>
          </div>
          <button className="btn btn--emerald">Save settings</button>
        </form>
        <section className="dash-card">
          <header><h2>How order alerts reach WhatsApp</h2></header>
          <ol className="steps-list">
            <li>A customer sends an order request from the shop.</li>
            <li>The <code>onOrderCreated</code> Cloud Function re-prices it from the catalogue and the WhatsApp bot (Meta WhatsApp Cloud API) messages this number with the full order.</li>
            <li>Reply <code>CONFIRM LEAF-XXXX</code> or <code>CANCEL LEAF-XXXX</code> to the bot to update the order without opening the dashboard.</li>
            <li>Every status change is sent to the customer on WhatsApp automatically.</li>
          </ol>
          {isDemo && (
            <>
              <p className="muted small">Demo mode: no messages are sent. Configure Firebase and the WhatsApp secrets (see README) to go live.</p>
              <button className="btn btn--danger btn--sm" onClick={() => confirm('Reset all demo data in this browser?') && backend.resetDemo().then(() => toast('Demo data reset'))}>Reset demo data</button>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
