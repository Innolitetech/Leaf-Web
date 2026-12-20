import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, Field, useSeo } from '../components/ui.jsx'
import { appointmentServices, brand, contactFaqs } from '../data/site.js'
import { waLink } from '../lib/orderUtils.js'
import { useSettings } from '../lib/store.jsx'

const TABS = { appointment: 'Service enquiry', general: 'General enquiry' }

export default function Contact() {
  useSeo({
    title: 'Contact',
    description: 'Send an enquiry to Leaf Professional Salon & Spa, Madurai — for services, bridal & groom makeovers, the shop or Leaf Academy.',
    path: '/contact',
  })
  const [params] = useSearchParams()
  const settings = useSettings()
  const page = usePageMotion()
  const [tab, setTab] = useState(params.get('topic') === 'academy' ? 'general' : 'appointment')
  const [done, setDone] = useState(null)
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: params.get('service') || '',
    date: params.get('date') || '',
    time: '',
    message: params.get('topic') === 'academy' ? 'Please let me know when Leaf Academy admissions open.' : '',
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const number = settings.whatsappNumber || undefined

  const submit = (e) => {
    e.preventDefault()
    const text = [
      `${TABS[tab]} — Leaf website`,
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
            <Eyebrow>Contact Leaf</Eyebrow>
            <h1 className="display display--xl" data-split>
              Start a conversation with our team.
            </h1>
            <p className="lede" data-reveal>
              Tell us what you are looking for — hair, skin, bridal preparation, retail orders or Leaf Academy — and our team will guide you personally.
            </p>
            <dl className="contact__facts" data-reveal>
              <div>
                <dt>Location</dt>
                <dd>{brand.name}<br />{brand.location}</dd>
              </div>
              <div>
                <dt>Enquiries</dt>
                <dd>{number ? 'Direct via WhatsApp using the form' : 'Shared directly on WhatsApp once confirmed — use the form to prepare your message'}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="link-btn" href={`mailto:${brand.email}`}>{brand.email}</a>
                </dd>
              </div>
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a className="link-btn" href={brand.instagram} target="_blank" rel="noreferrer">{brand.instagramHandle} ↗</a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="window window--dark enquiry" data-reveal>
            {done ? (
              <div className="enquiry__done">
                <h2>Enquiry ready.</h2>
                <p>
                  {done.sent
                    ? 'WhatsApp has opened with your message filled in. Press send and the Leaf team will reply there.'
                    : 'Your enquiry summary is ready below. Copy and share it with the Leaf team on WhatsApp or Instagram.'}
                </p>
                {!done.sent && <pre className="enquiry__copy">{done.text}</pre>}
                <button type="button" className="btn btn--gold" onClick={() => setDone(null)}>Send another enquiry</button>
              </div>
            ) : (
              <>
                <div className="tabs" role="tablist">
                  {Object.entries(TABS).map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      aria-selected={tab === k}
                      className={tab === k ? 'is-active' : ''}
                      onClick={() => setTab(k)}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <form onSubmit={submit} className="form-grid">
                  <Field label="Name">
                    <input required value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" />
                  </Field>
                  <Field label="Phone number">
                    <input required type="tel" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile number" autoComplete="tel" />
                  </Field>
                  {tab === 'appointment' && (
                    <>
                      <Field label="Service category">
                        <select required value={form.service} onChange={set('service')}>
                          <option value="">Select a service</option>
                          {[...new Set([...appointmentServices, ...(form.service && !appointmentServices.includes(form.service) ? [form.service] : [])])].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </Field>
                      <div className="form-grid__pair">
                        <Field label="Preferred date">
                          <input type="date" value={form.date} onChange={set('date')} />
                        </Field>
                        <Field label="Preferred time">
                          <input type="time" value={form.time} onChange={set('time')} />
                        </Field>
                      </div>
                    </>
                  )}
                  <Field label="Message (optional)">
                    <textarea rows="3" value={form.message} onChange={set('message')} placeholder="Share any details, hair length or occasion date" />
                  </Field>
                  <button type="submit" className="btn btn--gold btn--block btn--lg">Send enquiry on WhatsApp</button>
                  <p className="form-fine form-fine--light">
                    Online slot booking is paused — this opens a direct WhatsApp enquiry and our team confirms availability with you.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section section--ivory-deep" aria-labelledby="faq-title">
        <div className="container faq">
          <div className="faq__head">
            <Eyebrow>Common questions</Eyebrow>
            <h2 id="faq-title" className="display display--sm" data-split>
              Helpful answers before you visit.
            </h2>
          </div>
          <ul className="faq__list">
            {contactFaqs.map((item, i) => (
              <li key={item.q} className={`faq__item ${openFaq === i ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq__q"
                  aria-expanded={openFaq === i}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span>{item.q}</span>
                  <span className="svc-row__plus" aria-hidden="true" />
                </button>
                <div className="faq__body">
                  <div className="faq__inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
