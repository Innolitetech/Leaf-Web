import { useEffect, useRef } from 'react'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

/** Fullscreen gallery viewer: ←/→ navigate, Esc closes, focus is trapped and restored. */
export default function Lightbox({ items, index, onClose, onIndex }) {
  const root = useRef(null)
  const returnTo = useRef(document.activeElement)
  useScrollLock(true)
  const item = items[index]

  useEffect(() => {
    root.current?.querySelector('.lightbox__close')?.focus()
    const back = returnTo.current
    return () => back?.focus?.()
  }, [])

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
      if (e.key === 'Tab') {
        const f = [...root.current.querySelectorAll('button')]
        if (e.shiftKey && document.activeElement === f[0]) (e.preventDefault(), f.at(-1).focus())
        else if (!e.shiftKey && document.activeElement === f.at(-1)) (e.preventDefault(), f[0].focus())
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, items.length, onClose, onIndex])

  if (!item) return null
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} ref={root} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close">×</button>
      <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous image">←</button>
      <figure className="lightbox__figure" key={item.id}>
        <img src={item.image.replace(/w=\d+/, 'w=1600')} alt={item.title} decoding="async" />
        <figcaption>
          <span>{item.category}</span>
          <strong>{item.title}</strong>
          <small>{index + 1} / {items.length}</small>
        </figcaption>
      </figure>
      <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => onIndex((index + 1) % items.length)} aria-label="Next image">→</button>
    </div>
  )
}
