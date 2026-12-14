import { useEffect, useRef } from 'react'
import { gsap } from './gsap.js'
import { prefersReducedMotion } from './SmoothScroll.jsx'

const FRONT = [224, 201, 139]
const BACK = [11, 64, 53]
const EDGE = [201, 164, 92]

/**
 * Ribbon Trail cursor — an original implementation inspired by the ReactBits Pro
 * "Ribbon Trail" idea. A spring-chained ribbon follows the pointer and twists
 * along its length: the front face is champagne gold, the back face is emerald.
 * Disabled for touch pointers and reduced motion.
 */
export default function RibbonTrail({
  points = 34,
  width = 16,
  twist = 2.4,
  front = FRONT,
  back = BACK,
  edge = EDGE,
}) {
  const canvasRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false }
    const chain = Array.from({ length: points }, () => ({ x: mouse.x, y: mouse.y }))
    let energy = 0
    let phase = 0
    const dot = dotRef.current
    const setDotX = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power3' })
    const setDotY = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power3' })

    const onMove = (e) => {
      if (!mouse.active) chain.forEach((p) => ((p.x = e.clientX), (p.y = e.clientY)))
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
      setDotX(e.clientX)
      setDotY(e.clientY)
      dot.style.opacity = 1
    }
    const onLeave = () => {
      mouse.active = false
      dot.style.opacity = 0
    }
    const onOver = (e) => {
      const hot = e.target.closest('a,button,[role="button"],input,select,textarea,label,.flex-carousel')
      dot.classList.toggle('is-hot', Boolean(hot))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerover', onOver)

    const tick = () => {
      // head follows the pointer, every link follows the one before it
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
      energy += (Math.min(1, travelled / 260) - energy) * 0.12
      phase += 0.035 + energy * 0.08

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      if (energy < 0.004) return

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
        const light = 0.55 + 0.45 * Math.abs(tw0)
        const alpha = (1 - t0) * 0.92
        ctx.beginPath()
        ctx.moveTo(p.x + ox0, p.y + oy0)
        ctx.lineTo(n.x + ox1, n.y + oy1)
        ctx.lineTo(n.x - ox1, n.y - oy1)
        ctx.lineTo(p.x - ox0, p.y - oy0)
        ctx.closePath()
        ctx.fillStyle = `rgba(${(c[0] * light) | 0},${(c[1] * light) | 0},${(c[2] * light) | 0},${alpha})`
        ctx.fill()
        // fine gold hem on both edges
        ctx.strokeStyle = `rgba(${edge[0]},${edge[1]},${edge[2]},${alpha * 0.55})`
        ctx.lineWidth = 0.75
        ctx.beginPath()
        ctx.moveTo(p.x + ox0, p.y + oy0)
        ctx.lineTo(n.x + ox1, n.y + oy1)
        ctx.moveTo(p.x - ox0, p.y - oy0)
        ctx.lineTo(n.x - ox1, n.y - oy1)
        ctx.stroke()
      }
    }
    gsap.ticker.add(tick)
    document.documentElement.classList.add('has-ribbon-cursor')
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.classList.remove('has-ribbon-cursor')
    }
  }, [points, width, twist, front, back, edge])

  return (
    <>
      <canvas ref={canvasRef} className="ribbon-trail" aria-hidden="true" />
      <span ref={dotRef} className="ribbon-dot" aria-hidden="true" />
    </>
  )
}
