import { useEffect, useRef, useState } from 'react'
import { gsap } from './gsap.js'
import { prefersReducedMotion } from './SmoothScroll.jsx'

const FRONT = [224, 201, 139]
const BACK = [11, 64, 53]
const EDGE = [201, 164, 92]

/**
 * Ribbon Trail cursor — champagne silk ribbon following fine desktop pointers.
 * Completely unmounted on touch/coarse devices and reduced motion, and pauses
 * its ticker loop automatically whenever the pointer is idle (0% idle CPU/GPU).
 */
export default function RibbonTrail({
  points = 28,
  width = 12,
  twist = 2.2,
  front = FRONT,
  back = BACK,
  edge = EDGE,
}) {
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      !prefersReducedMotion() &&
      window.matchMedia('(pointer: fine)').matches,
  )
  const canvasRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    const dot = dotRef.current
    if (!canvas || !dot) return
    const ctx = canvas.getContext('2d')
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let vw = window.innerWidth
    let vh = window.innerHeight

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      vw = window.innerWidth
      vh = window.innerHeight
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    const mouse = { x: vw / 2, y: vh / 2, active: false }
    const chain = Array.from({ length: points }, () => ({ x: mouse.x, y: mouse.y }))
    let energy = 0
    let phase = 0
    let running = false
    let dirty = false

    const setDotX = gsap.quickTo(dot, 'x', { duration: 0.14, ease: 'power3.out' })
    const setDotY = gsap.quickTo(dot, 'y', { duration: 0.14, ease: 'power3.out' })

    const tick = () => {
      if (document.hidden) return
      chain[0].x += (mouse.x - chain[0].x) * 0.42
      chain[0].y += (mouse.y - chain[0].y) * 0.42
      let travelled = 0
      for (let i = 1; i < chain.length; i++) {
        const a = chain[i - 1]
        const b = chain[i]
        const nx = b.x + (a.x - b.x) * 0.36
        const ny = b.y + (a.y - b.y) * 0.36
        travelled += Math.abs(nx - b.x) + Math.abs(ny - b.y)
        b.x = nx
        b.y = ny
      }
      energy += (Math.min(1, travelled / 280) - energy) * 0.12
      phase += 0.032 + energy * 0.075

      if (energy < 0.004) {
        if (dirty) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.clearRect(0, 0, vw, vh)
          dirty = false
        }
        stop()
        return
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, vw, vh)
      dirty = true

      for (let i = 0; i < chain.length - 1; i++) {
        const p = chain[i]
        const n = chain[i + 1]
        const t0 = i / (chain.length - 1)
        const t1 = (i + 1) / (chain.length - 1)
        const w0 = width * (1 - t0) ** 0.9 * energy
        const w1 = width * (1 - t1) ** 0.9 * energy
        const tw0 = Math.cos(t0 * twist * Math.PI + phase)
        const tw1 = Math.cos(t1 * twist * Math.PI + phase)
        let dx = n.x - p.x
        let dy = n.y - p.y
        const len = Math.hypot(dx, dy) || 1
        dx /= len
        dy /= len
        const ox0 = -dy * w0 * tw0
        const oy0 = dx * w0 * tw0
        const ox1 = -dy * w1 * tw1
        const oy1 = dx * w1 * tw1
        const c = tw0 >= 0 ? front : back
        const light = 0.58 + 0.42 * Math.abs(tw0)
        const alpha = (1 - t0) * 0.78
        ctx.beginPath()
        ctx.moveTo(p.x + ox0, p.y + oy0)
        ctx.lineTo(n.x + ox1, n.y + oy1)
        ctx.lineTo(n.x - ox1, n.y - oy1)
        ctx.lineTo(p.x - ox0, p.y - oy0)
        ctx.closePath()
        ctx.fillStyle = `rgba(${(c[0] * light) | 0},${(c[1] * light) | 0},${(c[2] * light) | 0},${alpha})`
        ctx.fill()
        ctx.strokeStyle = `rgba(${edge[0]},${edge[1]},${edge[2]},${alpha * 0.45})`
        ctx.lineWidth = 0.75
        ctx.beginPath()
        ctx.moveTo(p.x + ox0, p.y + oy0)
        ctx.lineTo(n.x + ox1, n.y + oy1)
        ctx.moveTo(p.x - ox0, p.y - oy0)
        ctx.lineTo(n.x - ox1, n.y - oy1)
        ctx.stroke()
      }
    }

    const start = () => {
      if (running) return
      running = true
      gsap.ticker.add(tick)
    }
    const stop = () => {
      if (!running) return
      running = false
      gsap.ticker.remove(tick)
    }

    const onMove = (e) => {
      if (!mouse.active) {
        chain.forEach((p) => {
          p.x = e.clientX
          p.y = e.clientY
        })
      }
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
      setDotX(e.clientX)
      setDotY(e.clientY)
      dot.style.opacity = '1'
      start()
    }
    const onLeave = () => {
      mouse.active = false
      dot.style.opacity = '0'
    }
    const onOver = (e) => {
      const hot = e.target.closest?.('a,button,[role="button"],input,select,textarea,label,.flex-carousel')
      dot.classList.toggle('is-hot', Boolean(hot))
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerover', onOver)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerover', onOver)
    }
  }, [enabled, points, width, twist, front, back, edge])

  if (!enabled) return null
  return (
    <>
      <canvas ref={canvasRef} className="ribbon-trail" aria-hidden="true" />
      <span ref={dotRef} className="ribbon-dot" aria-hidden="true" />
    </>
  )
}
