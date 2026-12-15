import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import logoSvg from '../assets/leaf-logo.svg?raw'
import { gsap } from './gsap.js'
import { prefersReducedMotion, useScrollLock } from './SmoothScroll.jsx'

const SESSION_KEY = 'leaf.intro.seen'

/** Resolves when the intro has finished (or immediately if skipped / deep link). */
export function onIntroDone(cb) {
  if (window.__leafIntroDone) return cb()
  window.addEventListener('leaf:intro-done', cb, { once: true })
}
const finish = () => {
  window.__leafIntroDone = true
  window.dispatchEvent(new Event('leaf:intro-done'))
}

/**
 * Crisp 1.6s brand emblem curtain reveal: badge ring + emblem draw -> wordmark
 * rises -> leaf-curved curtain lifts. Plays once per session on the Home route
 * only so direct deep links never wait behind a splash screen.
 */
export default function LogoLoader() {
  const { pathname } = useLocation()
  const [show, setShow] = useState(() => pathname === '/' && !sessionStorage.getItem(SESSION_KEY) && !prefersReducedMotion())
  const root = useRef(null)
  useScrollLock(show)

  useEffect(() => {
    if (!show) {
      finish()
      return
    }
    const el = root.current
    const svg = el?.querySelector('.loader__logo svg')
    if (!svg) {
      finish()
      setShow(false)
      return
    }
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
      finish()
      setShow(false)
    }

    emblemPaths.forEach((p) => {
      const len = p.getTotalLength()
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, stroke: '#E0C98B', strokeWidth: 2, fillOpacity: 0 })
    })
    gsap.set(letters, { yPercent: 55, opacity: 0, transformOrigin: '50% 100%' })
    gsap.set(subtitle, { clipPath: 'inset(0 100% 0 0)' })
    gsap.set(rules, { scaleX: 0, transformOrigin: (i) => (i === 0 ? '100% 50%' : '0% 50%') })
    gsap.set(unisex, { opacity: 0 })

    const tl = gsap.timeline({ delay: 0.08, onComplete: done })
    tl.to('.loader__ring circle', { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, 0)
      .to(emblemPaths, { strokeDashoffset: 0, duration: 0.72, stagger: 0.04, ease: 'power2.inOut' }, 0.04)
      .to(emblemPaths, { fillOpacity: 1, strokeWidth: 0, duration: 0.45, stagger: 0.025, ease: 'power2.out' }, 0.5)
      .to(letters, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.045, ease: 'expo.out' }, 0.55)
      .to(subtitle, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'expo.inOut' }, 0.72)
      .to(rules, { scaleX: 1, duration: 0.45, ease: 'expo.out' }, 0.86)
      .to(unisex, { opacity: 1, duration: 0.35 }, 0.92)
      .to('.loader__logo', { scale: 0.95, yPercent: -8, opacity: 0, duration: 0.4, ease: 'expo.in' }, 1.15)
      .add(finish, 1.32)
      .to('.loader__curtain', { attr: { d: 'M0 0 H100 V55 Q50 96 0 55 Z' }, duration: 0.34, ease: 'power3.in' }, 1.24)
      .to('.loader__curtain', { attr: { d: 'M0 0 H100 V0 Q50 0 0 0 Z' }, duration: 0.42, ease: 'power3.out' }, 1.56)
      .to('.loader__stage, .loader__skip', { opacity: 0, duration: 0.2 }, 1.22)

    return () => tl.kill()
  }, [show])

  if (!show) return null
  return (
    <div className="loader" ref={root} role="status" aria-label="Opening Leaf Professional Salon & Spa">
      <svg className="loader__curtain-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="loader__curtain" d="M0 0 H100 V100 Q50 100 0 100 Z" />
      </svg>
      <div className="loader__stage">
        <svg className="loader__ring" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="96" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <div className="loader__logo" dangerouslySetInnerHTML={{ __html: logoSvg }} />
      </div>
      <button
        type="button"
        className="loader__skip"
        onClick={() => (sessionStorage.setItem(SESSION_KEY, '1'), finish(), setShow(false))}
      >
        Skip
      </button>
    </div>
  )
}
