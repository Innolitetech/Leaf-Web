import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BorderTrail from '../components/BorderTrail.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, Field, useSeo } from '../components/ui.jsx'
import { appointmentServices, brand } from '../data/site.js'
import { waLink } from '../lib/orderUtils.js'
import { useSettings } from '../lib/store.jsx'

const TABS = { appointment: 'Appointment enquiry', general: 'General enquiry' }

export default function Contact() {
  useSeo({ title: 'Contact', description: 'Send an enquiry to Leaf Professional Salon & Spa, Madurai — for services, bridal & groom makeovers, the shop or Leaf Academy.', path: '/contact' })
  const [params] = useSearchParams()
  const settings = useSettings()
  const page = usePageMotion()
  const [tab, setTab] = useState(params.get('topic') === 'academy' ? 'general' : 'appointment')
  const [done, setDone] = useState(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: params.get('service') || '',
    date: params.get('date') || '',
    time: '',
    message: params.get('topic') === 'academy' ? 'Please let me know when Leaf Academy opens.' : '',
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const number = settings.whatsappNumber || undefined

  const submit = (e) => {
    e.preventDefault()
    const text = [
      `🌿 ${TABS[tab]} · Leaf website`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      tab === 'appointment' && form.service && `Service: ${form.service}`,
      tab === 'appointment' && form.date && `Preferred date: ${form.date}`,
      tab === 'appointment' && form.time && `Preferred time: ${form.time}`,
      form.message && `Message: ${form.message}`,
    ].filter(Boolean).join('\n')
    const link = waLink(text, number)
    if (link) window.open(link, '_blank', 'noopener')
    setDone({ sent: Boolean(link), text })
  }

  return (
    <div ref={page} className="page page--contact">
      <section className="section section--ivory section--first">
        <div className="container contact">
          <div className="contact__intro">
            <Eyebrow>Let’s begin</Eyebrow>
            <h1 className="display display--xl" data-split>Your next beauty <em>experience begins here.</em></h1>
            <p className="lede" data-reveal>Tell us what you’re looking for and the Leaf team can guide you to the right experience.</p>
            <dl className="contact__facts" data-reveal>
              <div><dt>Visit</dt><dd>{brand.name}<br />{brand.location}</dd></div>
              <div><dt>Reach out</dt><dd>Phone number to be confirmed<br />{number ? 'WhatsApp — use the form' : 'WhatsApp contact to be confirmed'}</dd></div>
              <div><dt>Hours</dt><dd>Opening hours to be confirmed<br />Contact Leaf for details</dd></div>
            </dl>
            <div className="map-card" data-reveal>
              <div className="map-card__map" aria-hidden="true"><span className="map-card__pin">✦</span><small>Madurai</small></div>
              <div>
                <Eyebrow>Find your way</Eyebrow>
                <h2 className="display display--sm">A calm destination in Madurai.</h2>
                <p>Google Maps will be connected once the confirmed salon address is provided.</p>
              </div>
            </div>
          </div>

          <div className="window window--dark enquiry" data-reveal>
            <BorderTrail size={130} duration={9} />
            {done ? (
              <div className="enquiry__done">
                <h2>Thank you for your enquiry.</h2>
                <p>{done.sent ? 'WhatsApp has opened with your message ready — press send and the Leaf team will reply there.' : 'WhatsApp contact will be connected once Leaf confirms the number. Your enquiry is ready below — copy it to send to Leaf.'}</p>
                {!done.sent && <pre className="enquiry__copy">{done.text}</pre>}
                <button className="btn btn--gold" onClick={() => setDone(null)}>Send another enquiry</button>
              </div>
            ) : (
              <>
                <div className="tabs" role="tablist">
                  {Object.entries(TABS).map(([k, l]) => (
                    <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>{l}</button>
                  ))}
                </div>
                <form onSubmit={submit} className="form-grid">
                  <Field label="Name"><input required value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></Field>
                  <Field label="Phone number"><input required type="tel" value={form.phone} onChange={set('phone')} placeholder="Your phone number" autoComplete="tel" /></Field>
                  {tab === 'appointment' && (
                    <>
                      <Field label="Service category">
                        <select required value={form.service} onChange={set('service')}>
                          <option value="">Select a service</option>
                          {[...new Set([...appointmentServices, ...(form.service && !appointmentServices.includes(form.service) ? [form.service] : [])])].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </Field>
                      <div className="form-grid__pair">
                        <Field label="Preferred date"><input type="date" value={form.date} onChange={set('date')} /></Field>
                        <Field label="Preferred time"><input type="time" value={form.time} onChange={set('time')} /></Field>
                      </div>
                    </>
                  )}
                  <Field label="Additional message"><textarea rows="3" value={form.message} onChange={set('message')} placeholder="Tell us a little more (optional)" /></Field>
                  <button className="btn btn--gold btn--block btn--lg">Send enquiry on WhatsApp</button>
                  <p className="form-fine form-fine--light">Online appointment booking is on hold — this sends an enquiry and the Leaf team will confirm with you.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
