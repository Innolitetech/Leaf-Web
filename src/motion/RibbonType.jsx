import { useEffect, useId, useRef } from 'react'
import { gsap, ScrollTrigger } from './gsap.js'
import { prefersReducedMotion } from './SmoothScroll.jsx'

/**
 * Ribbon Type — typography travelling along an undulating botanical fabric
 * ribbon whose wave amplitude and speed respond to scroll velocity.
 * Optimised with leaner SVG sampling, IntersectionObserver + document.hidden
 * gating, and zero per-frame CSS drop-shadow filters.
 */
export default function RibbonType({
  text = 'Hair   /   Skin   /   Spa   /   Bridal   /   Groom   /   Academy   /',
  speed = 64,
  amplitude = 40,
  wavelength = 960,
  tilt = -3,
  variant = 'emerald',
  className = '',
}) {
  const uid = useId().replace(/:/g, '')
  const root = useRef(null)
  const band = useRef(null)
  const hemA = useRef(null)
  const hemB = useRef(null)
  const guide = useRef(null)
  const tp = useRef(null)
  const measure = useRef(null)

  useEffect(() => {
    const W = 1800
    const H = 300
    const step = 44
    const k = (Math.PI * 2) / wavelength
    let phase = 0
    let offset = 0
    let boost = 0
    let len = 1
    const still = prefersReducedMotion()

    const pathAt = (dy, ph, amp) => {
      let d = ''
      for (let x = -200; x <= W + 240; x += step) {
        const y = H / 2 + dy + Math.sin(x * k + ph) * amp + Math.sin(x * k * 0.47 + ph * 0.6) * amp * 0.24
        d += `${x === -200 ? 'M' : 'L'}${x} ${y.toFixed(1)}`
      }
      return d
    }
    const measureLen = () => {
      len = measure.current?.getComputedTextLength() || 1
    }
    measureLen()
    document.fonts?.ready.then(measureLen)

    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        boost = Math.min(1, Math.abs(self.getVelocity()) / 2600)
      },
    })

    let alive = true
    const render = (dt = 0.016) => {
      if (!alive || document.hidden || !band.current || !tp.current) return
      boost *= 0.94
      phase += dt * (0.85 + boost * 2.2)
      offset = (offset + dt * speed * (1 + boost * 3.5)) % len
      const amp = amplitude * (1 + boost * 0.65)
      const mid = pathAt(0, phase, amp)
      band.current.setAttribute('d', mid)
      guide.current.setAttribute('d', pathAt(10, phase, amp))
      hemA.current.setAttribute('d', pathAt(-33, phase, amp))
      hemB.current.setAttribute('d', pathAt(33, phase, amp))
      tp.current.setAttribute('startOffset', String(-offset))
    }
    render()
    if (still) return () => ((alive = false), st.kill())
    const tick = (_t, delta) => render(Math.min(delta, 50) / 1000)
    const io = new IntersectionObserver(([e]) => {
      gsap.ticker.remove(tick)
      if (e.isIntersecting && alive) gsap.ticker.add(tick)
    })
    io.observe(root.current)
    return () => {
      alive = false
      st.kill()
      io.disconnect()
      gsap.ticker.remove(tick)
    }
  }, [speed, amplitude, wavelength])

  const repeated = Array.from({ length: 8 }, () => text).join('  ')
  return (
    <div
      ref={root}
      className={`ribbon-type ribbon-type--${variant} ${className}`}
      style={{ '--ribbon-tilt': `${tilt}deg` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1800 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`rt-sheen-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--rt-band)" />
            <stop offset="0.5" stopColor="var(--rt-band-hi)" />
            <stop offset="1" stopColor="var(--rt-band)" />
          </linearGradient>
        </defs>
        <path ref={band} className="ribbon-type__band" stroke={`url(#rt-sheen-${uid})`} />
        <path ref={hemA} className="ribbon-type__hem" />
        <path ref={hemB} className="ribbon-type__hem" />
        <path ref={guide} id={`rt-guide-${uid}`} fill="none" stroke="none" />
        <text className="ribbon-type__text">
          <textPath ref={tp} href={`#rt-guide-${uid}`}>{repeated}</textPath>
        </text>
        <text className="ribbon-type__text ribbon-type__measure" ref={measure}>{text + '  '}</text>
      </svg>
    </div>
  )
}
