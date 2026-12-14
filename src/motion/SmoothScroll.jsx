import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap.js'

const LenisCtx = createContext(null)
export const useLenis = () => useContext(LenisCtx)

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Lenis smooth scrolling driven by the GSAP ticker (single frame-loop owner).
 * GSAP ticker time is seconds → Lenis expects milliseconds.
 */
export function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null)
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const l = new Lenis({ autoRaf: false, duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
    const offScroll = l.on('scroll', ScrollTrigger.update)
    const update = (time) => l.raf(time * 1000)
    gsap.ticker.add(update)
    // Deliberate: avoids delayed scroll-linked updates after a dropped frame.
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => {
      gsap.ticker.remove(update)
      offScroll()
      l.destroy()
      setLenis(null)
    }
  }, [])

  // Route change → jump to top (or hash target) and re-measure triggers once layout settles.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const target = hash ? document.querySelector(hash) : null
    if (lenis) {
      lenis.scrollTo(target || 0, { immediate: !target, offset: -90, force: true })
    } else if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    const id = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => clearTimeout(id)
  }, [pathname, hash, lenis])

  // Images loading late change page height.
  useEffect(() => {
    let t
    const onLoad = (e) => {
      if (e.target.tagName !== 'IMG') return
      clearTimeout(t)
      t = setTimeout(() => ScrollTrigger.refresh(), 200)
    }
    document.addEventListener('load', onLoad, true)
    return () => document.removeEventListener('load', onLoad, true)
  }, [])

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>
}

/** Lock page scroll while a modal/drawer is open. */
export function useScrollLock(locked) {
  const lenis = useLenis()
  useEffect(() => {
    if (!locked) return
    lenis?.stop()
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = prev
    }
  }, [locked, lenis])
}
