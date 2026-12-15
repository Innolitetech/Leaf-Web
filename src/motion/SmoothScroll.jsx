import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap.js'

const LenisCtx = createContext(null)
export const useLenis = () => useContext(LenisCtx)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isCoarsePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/**
 * Lenis smooth scrolling on desktop fine-pointer devices, driven by the GSAP
 * ticker (single frame-loop owner). Coarse-pointer mobile devices keep native
 * touch momentum scrolling while ScrollTrigger continues to work seamlessly.
 */
export function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null)
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (prefersReducedMotion() || isCoarsePointer()) return
    const l = new Lenis({
      autoRaf: false,
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
    })
    const offScroll = l.on('scroll', ScrollTrigger.update)
    const update = (time) => l.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => {
      gsap.ticker.remove(update)
      offScroll()
      l.destroy()
      setLenis(null)
    }
  }, [])

  // Route change -> scroll to top (or wait briefly for lazy route hash target) and refresh triggers.
  useEffect(() => {
    if (first.current) {
      first.current = false
      if (!hash) return
    }

    let raf = 0
    let refreshTimer = 0
    const scrollToEl = (el) => {
      if (lenis) {
        lenis.scrollTo(el, { immediate: false, offset: -96, force: true })
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY - 96
        window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      }
    }

    if (hash) {
      const start = performance.now()
      const tryFind = () => {
        const target = document.getElementById(hash.slice(1))
        if (target) {
          // Wait one extra frame for lazy styles/accordions to settle before measuring
          raf = requestAnimationFrame(() => {
            scrollToEl(target)
            refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 300)
          })
        } else if (performance.now() - start < 1500) {
          raf = requestAnimationFrame(tryFind)
        }
      }
      raf = requestAnimationFrame(tryFind)
    } else {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
      else window.scrollTo(0, 0)
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(refreshTimer)
    }
  }, [pathname, hash, lenis])

  // Debounced ScrollTrigger refresh when below-the-fold images finish loading.
  useEffect(() => {
    let t = 0
    const onLoad = (e) => {
      if (e.target?.tagName !== 'IMG') return
      window.clearTimeout(t)
      t = window.setTimeout(() => ScrollTrigger.refresh(), 240)
    }
    document.addEventListener('load', onLoad, true)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('load', onLoad, true)
    }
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
