import { useEffect, useRef, useState } from 'react'
import logoSvg from '../assets/leaf-logo.svg?raw'
import { gsap } from './gsap.js'
import { prefersReducedMotion, useScrollLock } from './SmoothScroll.jsx'

const SESSION_KEY = 'leaf.intro.seen'

/** Resolves when the intro has finished (or immediately if it is skipped). */
export function onIntroDone(cb) {
  if (window.__leafIntroDone) return cb()
  window.addEventListener('leaf:intro-done', cb, { once: true })
}
const finish = () => {
  window.__leafIntroDone = true
  window.dispatchEvent(new Event('leaf:intro-done'))
}

/**
 * Logo reveal: badge ring draws → emblem strokes draw then fill with the brand
 * chartreuse-gold gradient → L·E·A·F rise → subtitle wipes → rules extend →
 * the curtain lifts with a curved edge. Plays once per session.
 */
export default function LogoLoader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem(SESSION_KEY))
  const root = useRef(null)
  const count = useRef(null)
  useScrollLock(show)

  useEffect(() => {
    if (!show) {
      finish()
      return
    }
    const el = root.current
    const svg = el.querySelector('.loader__logo svg')
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    svg.setAttribute('aria-hidden', 'true')
    const q = (s) => svg.querySelectorAll(s)
    const emblemPaths = q('#emblem path')
    const letters = q('#wordmark-leaf path')
    const subtitle = svg.querySelector('#subtitle-professional-salon-spa')
    const rules = q('#tagline-unisex rect')
    const unisex = svg.querySelector('#tagline-unisex path')

    const done = () => {
      sessionStorage.setItem(SESSION_KEY, '1')
      setShow(false)
    }

    if (prefersReducedMotion()) {
      const t = gsap.timeline({ onComplete: done })
      t.from(svg, { opacity: 0, duration: 0.6 }).to(el, { opacity: 0, duration: 0.5, delay: 0.6 })
      return () => t.kill()
    }

    emblemPaths.forEach((p) => {
      const len = p.getTotalLength()
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, stroke: '#E0C98B', strokeWidth: 2.2, fillOpacity: 0 })
    })
    gsap.set(letters, { yPercent: 70, opacity: 0, transformOrigin: '50% 100%' })
    gsap.set(subtitle, { clipPath: 'inset(0 100% 0 0)' })
    gsap.set(rules, { scaleX: 0, transformOrigin: (i) => (i === 0 ? '100% 50%' : '0% 50%') })
    gsap.set(unisex, { opacity: 0 })

    const counter = { v: 0 }
    const tl = gsap.timeline({ delay: 0.25, onComplete: done })
    tl.to('.loader__ring circle', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
      .to(counter, { v: 100, duration: 3.1, ease: 'power1.inOut', onUpdate: () => count.current && (count.current.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
      .to(emblemPaths, { strokeDashoffset: 0, duration: 1.5, stagger: 0.08, ease: 'power2.inOut' }, 0.1)
      .to(emblemPaths, { fillOpacity: 1, strokeWidth: 0, duration: 0.8, stagger: 0.05, ease: 'power2.out' }, 1.15)
      .to(letters, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.09, ease: 'expo.out' }, 1.35)
      .to(subtitle, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'expo.inOut' }, 1.7)
      .to(rules, { scaleX: 1, duration: 0.9, ease: 'expo.out' }, 2.15)
      .to(unisex, { opacity: 1, duration: 0.6 }, 2.3)
      .to('.loader__sheen', { xPercent: 260, duration: 1.1, ease: 'power2.inOut' }, 2.4)
      .to('.loader__meta', { opacity: 0, y: 10, duration: 0.4 }, 3.35)
      .to('.loader__logo', { scale: 0.92, yPercent: -12, opacity: 0, duration: 0.9, ease: 'expo.in' }, 3.4)
      .add(finish, 3.95)
      // curtain lifts with a bowed, leaf-like trailing edge
      .to('.loader__curtain', { attr: { d: 'M0 0 H100 V55 Q50 100 0 55 Z' }, duration: 0.55, ease: 'power3.in' }, 3.7)
      .to('.loader__curtain', { attr: { d: 'M0 0 H100 V0 Q50 0 0 0 Z' }, duration: 0.7, ease: 'power3.out' }, 4.25)
      .to('.loader__stage, .loader__skip', { opacity: 0, duration: 0.3 }, 3.7)
    return () => tl.kill()
  }, [show])

  if (!show) return null
  return (
    <div className="loader" ref={root} role="status" aria-label="Loading Leaf Professional Salon & Spa">
      <svg className="loader__curtain-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="loader__curtain" d="M0 0 H100 V100 Q50 100 0 100 Z" />
      </svg>
      <div className="loader__stage">
        <svg className="loader__ring" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="96" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <div className="loader__logo" dangerouslySetInnerHTML={{ __html: logoSvg }} />
        <span className="loader__sheen" aria-hidden="true" />
      </div>
      <div className="loader__meta">
        <span>Madurai · Tamil Nadu</span>
        <span className="loader__count" ref={count}>000</span>
        <span>Hair · Skin · Spa</span>
      </div>
      <button className="loader__skip" onClick={() => (sessionStorage.setItem(SESSION_KEY, '1'), setShow(false))}>Skip intro</button>
    </div>
  )
}
