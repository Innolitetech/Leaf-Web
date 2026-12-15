import { useMemo, useState } from 'react'
import { Eyebrow, Field } from '../components/ui.jsx'
import { getActiveAnnouncements } from '../layout/AnnouncementBar.jsx'
import { backend } from '../lib/backend.js'
import { useSettings, useToast } from '../lib/store.jsx'

const ROUTE_PRESETS = [
  { label: 'No link', value: '' },
  { label: 'Shop (/shop)', value: '/shop' },
  { label: 'Services (/services)', value: '/services' },
  { label: 'Bridal & Groom (/bridal)', value: '/bridal' },
  { label: 'Muhurtham Calendar (/muhurtham)', value: '/muhurtham' },
  { label: 'Track an Order (/track)', value: '/track' },
  { label: 'Leaf Academy (/academy)', value: '/academy' },
  { label: 'Contact & Enquiries (/contact)', value: '/contact' },
  { label: 'Custom path or URL…', value: '__custom__' },
]

const TONES = [
  { id: 'gold', label: 'Warm Gold', hint: 'Signature Leaf highlight' },
  { id: 'emerald', label: 'Deep Emerald', hint: 'Quiet botanical bar' },
  { id: 'ivory', label: 'Soft Ivory', hint: 'Minimal light strip' },
]

const PRESET_PATHS = new Set(ROUTE_PRESETS.map((r) => r.value).filter((v) => v && v !== '__custom__'))

const blankForm = {
  id: '',
  text: '',
  ctaLabel: '',
  ctaPreset: '',
  ctaCustom: '',
  tone: 'gold',
  active: true,
}

const uid = () => `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

/** Owner-only manager for the live Website Announcement Bar. */
export default function Announcements() {
  const settings = useSettings()
  const toast = useToast()
  const [form, setForm] = useState(blankForm)
  const [busy, setBusy] = useState(false)

  const list = useMemo(() => {
    if (Array.isArray(settings.announcements)) return settings.announcements
    if (settings.notice && String(settings.notice).trim()) {
      return [{ id: 'legacy-notice', text: settings.notice.trim(), tone: 'gold', active: true }]
    }
    return []
  }, [settings.announcements, settings.notice])

  const activeLive = useMemo(() => getActiveAnnouncements(settings), [settings])
  const resolvedCtaTo = form.ctaPreset === '__custom__' ? form.ctaCustom.trim() : form.ctaPreset

  const persist = async (nextList, message) => {
    setBusy(true)
    try {
      await backend.saveSettings({ announcements: nextList, notice: '' })
      toast(message)
    } catch (err) {
      toast(err.message, 'error')
    }
    setBusy(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    const text = form.text.trim()
    if (!text) return
    const ctaTo = resolvedCtaTo
    const ctaLabel = ctaTo ? form.ctaLabel.trim() || 'Learn more' : ''
    const item = {
      id: form.id || uid(),
      text,
      ctaLabel,
      ctaTo,
      tone: form.tone || 'gold',
      active: Boolean(form.active),
      updatedAt: Date.now(),
    }
    const exists = list.some((a) => a.id === item.id)
    const nextList = exists ? list.map((a) => (a.id === item.id ? item : a)) : [item, ...list]
    await persist(nextList, exists ? 'Announcement updated' : 'Announcement posted to website')
    setForm(blankForm)
  }

  const startEdit = (a) => {
    const isPreset = !a.ctaTo || PRESET_PATHS.has(a.ctaTo)
    setForm({
      id: a.id,
      text: a.text || '',
      ctaLabel: a.ctaLabel || '',
      ctaPreset: isPreset ? a.ctaTo || '' : '__custom__',
      ctaCustom: isPreset ? '' : a.ctaTo || '',
      tone: a.tone || 'gold',
      active: Boolean(a.active),
    })
  }

  const toggle = async (a, active) => {
    const nextList = list.map((x) => (x.id === a.id ? { ...x, active } : x))
    await persist(nextList, active ? 'Announcement is now live' : 'Announcement paused')
  }

  const remove = async (a) => {
    if (!confirm('Delete this announcement from the website?')) return
    const nextList = list.filter((x) => x.id !== a.id)
    if (form.id === a.id) setForm(blankForm)
    await persist(nextList, 'Announcement removed')
  }

  const previewText = form.text.trim() || activeLive[0]?.text || 'Write an announcement below to preview how it appears on the Leaf website.'
  const previewTone = form.text.trim() ? form.tone : activeLive[0]?.tone || form.tone
  const previewCta = form.text.trim()
    ? resolvedCtaTo
      ? form.ctaLabel.trim() || 'Learn more'
      : ''
    : activeLive[0]?.ctaLabel || ''

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <div>
          <Eyebrow>Owner portal · Live site banner</Eyebrow>
          <h1>Website announcements</h1>
          <p className="muted">
            Publish salon notices, seasonal openings, bridal bookings, or restock alerts directly to the top bar of the Leaf website.
            {activeLive.length > 0
              ? ` Currently ${activeLive.length} active ${activeLive.length === 1 ? 'announcement is' : 'announcements are'} live.`
              : ' The website bar is currently hidden.'}
          </p>
        </div>
      </div>

      <section className="dash-card">
        <header>
          <h2>Live website preview</h2>
          <span className="muted small">
            {form.text.trim() ? 'Draft preview' : activeLive.length ? 'Showing live bar' : 'No active announcements'}
          </span>
        </header>
        <div className={`ann-preview ann-preview--${previewTone}`} aria-live="polite">
          <span>{previewText}</span>
          {previewCta && <span className="ann-preview__cta">{previewCta}</span>}
        </div>
      </section>

      <div className="dash-cols">
        <form className="dash-card" onSubmit={submit}>
          <header>
            <h2>{form.id ? 'Edit announcement' : 'Post a new announcement'}</h2>
            {form.id && (
              <button type="button" className="link-btn" onClick={() => setForm(blankForm)}>
                Cancel edit
              </button>
            )}
          </header>

          <div className="form-grid">
            <Field label="Announcement message" hint="Keep it concise (under 140 characters) so it reads cleanly on mobile.">
              <textarea
                required
                rows="2"
                maxLength={160}
                value={form.text}
                onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                placeholder="e.g. Bridal & Muhurtham consultations are now open for next month."
              />
            </Field>

            <div className="form-grid__pair">
              <Field label="Link destination (optional)">
                <select
                  value={form.ctaPreset}
                  onChange={(e) => setForm((f) => ({ ...f, ctaPreset: e.target.value }))}
                >
                  {ROUTE_PRESETS.map((r) => (
                    <option key={r.label} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Link text (optional)">
                <input
                  value={form.ctaLabel}
                  onChange={(e) => setForm((f) => ({ ...f, ctaLabel: e.target.value }))}
                  placeholder="e.g. View dates"
                  disabled={!form.ctaPreset}
                />
              </Field>
            </div>

            {form.ctaPreset === '__custom__' && (
              <Field label="Custom path or URL" hint="Use a site path like /shop/botanical-hair-oil or a full https:// link.">
                <input
                  required
                  value={form.ctaCustom}
                  onChange={(e) => setForm((f) => ({ ...f, ctaCustom: e.target.value }))}
                  placeholder="/shop or https://…"
                />
              </Field>
            )}

            <div className="field">
              <span className="field__label">Bar appearance</span>
              <div className="tone-picker" role="radiogroup" aria-label="Announcement tone">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={form.tone === t.id}
                    className={`tone-pill tone-pill--${t.id} ${form.tone === t.id ? 'is-active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, tone: t.id }))}
                  >
                    <i aria-hidden="true" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="check">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              />
              Show immediately on the website
            </label>
          </div>

          <button type="submit" className="btn btn--emerald" disabled={busy}>
            {busy ? 'Saving…' : form.id ? 'Save announcement' : 'Post announcement'}
          </button>
        </form>

        <section className="dash-card">
          <header>
            <h2>Posted announcements</h2>
            <span className="muted small">{activeLive.length} live · {list.length} total</span>
          </header>
          {list.length === 0 ? (
            <p className="muted">No announcements posted yet. Use the form to publish a banner to the Leaf website.</p>
          ) : (
            <ul className="ann-list">
              {list.map((a) => (
                <li key={a.id} className={`ann-item ${a.active ? '' : 'is-paused'}`}>
                  <div className="ann-item__main">
                    <div className="ann-item__meta">
                      <span className={`ann-dot ann-dot--${a.tone || 'gold'}`} aria-hidden="true" />
                      <span className="muted small">{a.active ? 'Live on website' : 'Paused'}</span>
                      {a.ctaTo && <span className="ann-item__link">{a.ctaLabel || 'Link'} → {a.ctaTo}</span>}
                    </div>
                    <p>{a.text}</p>
                  </div>
                  <div className="ann-item__controls">
                    <label className="switch" title={a.active ? 'Pause announcement' : 'Publish announcement'}>
                      <input
                        type="checkbox"
                        checked={Boolean(a.active)}
                        disabled={busy}
                        onChange={(e) => toggle(a, e.target.checked)}
                        aria-label={`Toggle announcement: ${a.text}`}
                      />
                      <span />
                    </label>
                    <button type="button" className="link-btn" onClick={() => startEdit(a)}>Edit</button>
                    <button type="button" className="link-btn link-btn--danger" onClick={() => remove(a)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
