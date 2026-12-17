import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, Spinner, useSeo } from '../components/ui.jsx'
import { useMuhurtham } from '../lib/store.jsx'
import { muhurthamCalendar } from '../data/site.js'

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const YEAR = muhurthamCalendar.year
const STATUS = { peak: 'Peak date — book early', booked: 'Fully booked' }
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function Muhurtham() {
  useSeo({
    title: `Muhurtham calendar ${YEAR}`,
    description: `Tamil Muhurtham dates for ${YEAR} published by Leaf Professional Salon & Spa, Madurai — for planning bridal and groom makeovers.`,
    path: '/muhurtham',
  })
  const all = useMuhurtham()
  const dates = useMemo(() => all && all.filter((d) => d.date.startsWith(`${YEAR}-`)), [all])
  const [cursor, setCursor] = useState(() => {
    const n = new Date()
    if (n.getFullYear() < YEAR) return new Date(YEAR, 0, 1)
    if (n.getFullYear() > YEAR) return new Date(YEAR, 11, 1)
    return new Date(YEAR, n.getMonth(), 1)
  })
  const [picked, setPicked] = useState(null)
  const page = usePageMotion([dates?.length])
  const byDate = useMemo(() => Object.fromEntries((dates || []).map((d) => [d.date, d])), [dates])
  const today = key(new Date())

  const cells = useMemo(() => {
    const first = new Date(cursor)
    const start = new Date(first)
    start.setDate(1 - first.getDay())
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }, [cursor])
  const month = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const inMonth = (dates || []).filter((d) => d.date.startsWith(key(cursor).slice(0, 7)))
  const upcoming = (dates || []).filter((d) => d.date >= today)
  const shift = (n) => setCursor((c) => new Date(YEAR, Math.min(11, Math.max(0, c.getMonth() + n)), 1))
  const pickedEntry = picked ? byDate[picked] : null
  const pickedBooked = pickedEntry?.status === 'booked'

  return (
    <div ref={page} className="page page--muhurtham">
      <section className="page-hero page-hero--forest page-hero--compact">
        <div className="container split-head">
          <div>
            <Eyebrow light>Muhurtham calendar</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              Muhurtham dates for {YEAR}.
            </h1>
          </div>
          <p className="lede lede--light" data-reveal>
            Planning a wedding, engagement or reception in {YEAR}? Browse the Tamil Muhurtham dates published by Leaf for reference, then send an enquiry for your bridal or groom makeover.
          </p>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container cal-wrap">
          <div className="window window--form cal" data-reveal>
            <header className="cal__head">
              <button type="button" onClick={() => shift(-1)} aria-label="Previous month" disabled={cursor.getMonth() === 0}>←</button>
              <h2 aria-live="polite">{month}</h2>
              <button type="button" onClick={() => shift(1)} aria-label="Next month" disabled={cursor.getMonth() === 11}>→</button>
            </header>
            {!dates ? (
              <div className="page-loading"><Spinner /></div>
            ) : (
              <div className="cal__grid" role="grid" aria-label={`Muhurtham dates in ${month}`}>
                {WEEK.map((w) => <span key={w} className="cal__dow" role="columnheader">{w}</span>)}
                {cells.map((d) => {
                  const k = key(d)
                  const m = byDate[k]
                  const out = d.getMonth() !== cursor.getMonth()
                  return (
                    <button
                      type="button"
                      key={k}
                      role="gridcell"
                      className={`cal__day ${out ? 'is-out' : ''} ${m ? 'is-muhurtham' : ''} ${m?.status ? `is-${m.status}` : ''} ${k === today ? 'is-today' : ''} ${picked === k ? 'is-picked' : ''}`}
                      onClick={() => m && setPicked(k)}
                      aria-label={`${d.toDateString()}${m ? ` — Muhurtham: ${m.label}${m.status ? ` (${STATUS[m.status]})` : ''}` : ''}`}
                      tabIndex={m ? 0 : -1}
                    >
                      <span>{d.getDate()}</span>
                      {m && <span className="cal__dot" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            )}
            <div className="cal__legend">
              <span><span className="cal__legend-dot" aria-hidden="true" /> Muhurtham date</span>
              <span><span className="cal__legend-dot cal__legend-dot--peak" aria-hidden="true" /> Peak — book early</span>
              <span><span className="cal__legend-dot cal__legend-dot--booked" aria-hidden="true" /> Fully booked</span>
            </div>
            <p className="cal__note">
              {muhurthamCalendar.disclaimer} Source: {muhurthamCalendar.source}, confirmed by the {muhurthamCalendar.confirmedBy}.
            </p>
          </div>

          <aside className="cal-side">
            <h2 className="display display--sm">
              {inMonth.length ? `${inMonth.length} date${inMonth.length > 1 ? 's' : ''} in ${cursor.toLocaleDateString('en-IN', { month: 'long' })}` : 'Upcoming dates'}
            </h2>
            <ul className="cal-list">
              {(inMonth.length ? inMonth : upcoming.slice(0, 6)).map((d) => {
                const dt = new Date(d.date + 'T00:00:00')
                return (
                  <li key={d.id} className={`${picked === d.date ? 'is-picked' : ''} ${d.status ? `is-${d.status}` : ''}`}>
                    <button type="button" className="cal-list__btn" onClick={() => setPicked(d.date)}>
                      <span className="cal-list__day">
                        {dt.getDate()}
                        <small>{dt.toLocaleDateString('en-IN', { month: 'short' })}</small>
                      </span>
                      <span className="cal-list__info">
                        <strong>{dt.toLocaleDateString('en-IN', { weekday: 'long' })} · {d.label}</strong>
                        {d.status && <em className={`cal-tag cal-tag--${d.status}`}>{STATUS[d.status]}</em>}
                        {d.note && <small>{d.note}</small>}
                      </span>
                    </button>
                  </li>
                )
              })}
              {dates && !upcoming.length && <li className="cal-list__empty">{YEAR} dates will be published here soon.</li>}
            </ul>
            <div className="window window--dark cal-cta">
              {pickedBooked ? (
                <p>This date is already fully booked. Pick another Muhurtham date, or enquire and we will try to help.</p>
              ) : (
                <p>Found your date? Send an enquiry so our bridal and groom team can reserve time for a consultation.</p>
              )}
              <Link className="btn btn--gold" to={`/contact?service=Bridal%20%26%20Groom${picked ? `&date=${picked}` : ''}`}>
                {pickedBooked ? 'Enquire anyway' : 'Enquire for this date'}
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
