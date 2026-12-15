import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../lib/store.jsx'

const DISMISS_KEY = 'leaf.announcement.dismissed'

/** Normalize settings into a list of active public announcements. */
export function getActiveAnnouncements(settings = {}) {
  const list = Array.isArray(settings.announcements)
    ? settings.announcements.filter((a) => a && a.active && String(a.text || '').trim())
    : []
  if (list.length) return list
  if (settings.notice && String(settings.notice).trim()) {
    return [{ id: 'legacy-notice', text: settings.notice.trim(), tone: 'gold', active: true }]
  }
  return []
}

/**
 * Live website Announcement Bar controlled from the Owner Portal.
 * Dynamically measures its own height into `--announce-h` on :root so the
 * floating Navbar 12 dock and page top spacing never collide with it.
 */
export default function AnnouncementBar() {
  const settings = useSettings()
  const items = useMemo(() => getActiveAnnouncements(settings), [settings])
  const sig = items.map((i) => `${i.id}:${i.text}`).join('|')
  const [dismissedSig, setDismissedSig] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) || ''
    } catch {
      return ''
    }
  })
  const [idx, setIdx] = useState(0)
  const barRef = useRef(null)

  const visible = items.length > 0 && dismissedSig !== sig
  const current = items[idx % Math.max(1, items.length)]

  useEffect(() => {
    setIdx(0)
  }, [sig])

  // Gentle auto-cycle when Owner publishes multiple active announcements
  useEffect(() => {
    if (!visible || items.length < 2) return
    const id = window.setInterval(() => setIdx((n) => (n + 1) % items.length), 6500)
    return () => window.clearInterval(id)
  }, [visible, items.length])

  // Sync exact height to CSS custom property --announce-h
  useEffect(() => {
    const root = document.documentElement
    if (!visible || !barRef.current) {
      root.style.setProperty('--announce-h', '0px')
      return
    }
    const sync = () => {
      const h = barRef.current?.offsetHeight || 0
      root.style.setProperty('--announce-h', `${h}px`)
    }
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(barRef.current)
    return () => {
      ro.disconnect()
      root.style.setProperty('--announce-h', '0px')
    }
  }, [visible, current?.text])

  if (!visible || !current) return null

  const dismiss = () => {
    setDismissedSig(sig)
    try {
      sessionStorage.setItem(DISMISS_KEY, sig)
    } catch {
      /* ignore storage errors */
    }
  }

  const ctaExternal = current.ctaTo?.startsWith('http')

  return (
    <div
      ref={barRef}
      className={`announce-bar announce-bar--${current.tone || 'gold'}`}
      role="region"
      aria-label="Salon announcement"
    >
      <div className="announce-bar__inner">
        {items.length > 1 && (
          <button
            type="button"
            className="announce-bar__nav"
            onClick={() => setIdx((n) => (n - 1 + items.length) % items.length)}
            aria-label="Previous announcement"
          >
            ‹
          </button>
        )}
        <p className="announce-bar__text">
          <span>{current.text}</span>
          {current.ctaLabel && current.ctaTo && (
            ctaExternal ? (
              <a className="announce-bar__cta" href={current.ctaTo} target="_blank" rel="noreferrer">
                {current.ctaLabel} ↗
              </a>
            ) : (
              <Link className="announce-bar__cta" to={current.ctaTo}>
                {current.ctaLabel}
              </Link>
            )
          )}
        </p>
        {items.length > 1 && (
          <button
            type="button"
            className="announce-bar__nav"
            onClick={() => setIdx((n) => (n + 1) % items.length)}
            aria-label="Next announcement"
          >
            ›
          </button>
        )}
      </div>
      <button type="button" className="announce-bar__close" onClick={dismiss} aria-label="Dismiss announcement">
        ×
      </button>
    </div>
  )
}
