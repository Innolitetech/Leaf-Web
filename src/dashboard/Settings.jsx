import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Field } from '../components/ui.jsx'
import { backend, isDemo } from '../lib/backend.js'
import { useSettings, useToast } from '../lib/store.jsx'

/** Owner only: the WhatsApp line and store preferences. */
export default function Settings({ basePath = '/owner' }) {
  const settings = useSettings()
  const toast = useToast()
  const [whatsappNumber, setWhatsappNumber] = useState('')
  useEffect(() => setWhatsappNumber(settings.whatsappNumber || ''), [settings.whatsappNumber])

  const save = async (e) => {
    e.preventDefault()
    try {
      await backend.saveSettings({ whatsappNumber: whatsappNumber.replace(/\D/g, '') })
      toast('Settings saved')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-hello"><h1>Settings</h1></div>
      <div className="dash-cols">
        <div className="dash-stack">
          <form className="dash-card" onSubmit={save}>
            <header><h2>WhatsApp line</h2></header>
            <div className="form-grid">
              <Field label="Leaf WhatsApp number" hint="International format, digits only — e.g. 919876543210. Customers’ “Send on WhatsApp” buttons and the bot’s owner alerts go here.">
                <input inputMode="numeric" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="91XXXXXXXXXX" />
              </Field>
            </div>
            <button type="submit" className="btn btn--emerald">Save settings</button>
          </form>

          <section className="dash-card">
            <header><h2>Website announcement bar</h2></header>
            <p className="muted">Publish, pause, or style live top-bar notices across the Leaf website from the Announcements manager.</p>
            <div className="btn-row" style={{ marginTop: 18 }}>
              <Link className="btn btn--outline btn--sm" to={`${basePath}/announcements`}>Open announcements manager</Link>
            </div>
          </section>
        </div>

        <section className="dash-card">
          <header><h2>How order alerts reach WhatsApp</h2></header>
          <ol className="steps-list">
            <li>A customer sends an order request from the shop.</li>
            <li>The <code>onOrderCreated</code> Cloud Function re-prices it from the catalogue and the WhatsApp bot (Meta WhatsApp Cloud API) messages this number with the full order.</li>
            <li>Reply <code>CONFIRM LEAF-XXXX</code> or <code>CANCEL LEAF-XXXX</code> to the bot to update the order without opening the portal.</li>
            <li>Every status change is sent to the customer on WhatsApp automatically.</li>
          </ol>
          {isDemo && (
            <>
              <p className="muted small" style={{ marginTop: 18 }}>Demo mode: no messages are sent. Configure Firebase and the WhatsApp secrets (see README) to go live.</p>
              <button type="button" className="btn btn--danger btn--sm" style={{ marginTop: 12 }} onClick={() => confirm('Reset all demo data in this browser?') && backend.resetDemo().then(() => toast('Demo data reset'))}>Reset demo data</button>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
