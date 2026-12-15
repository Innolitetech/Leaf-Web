import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP } from './gsap.js'
import { isCoarsePointer, prefersReducedMotion } from './SmoothScroll.jsx'

/**
 * Page-level choreography. Attach the returned ref to a page root and mark
 * elements with:
 *   data-reveal            -> fade + subtle rise when scrolled into view (batched)
 *   data-reveal="clip"     -> architectural image curtain wipe
 *   data-split             -> headline split into masked lines that rise cleanly
 *   data-parallax="0.08"   -> scrubbed vertical drift (desktop)
 */
export function usePageMotion(deps = []) {
  const scope = useRef(null)
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      if (prefersReducedMotion()) {
        gsap.set(root.querySelectorAll('[data-reveal],[data-split]'), { clearProps: 'all', opacity: 1 })
        return
      }

      const coarse = isCoarsePointer()

      root.querySelectorAll('[data-split]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.05,
              stagger: 0.08,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            }),
        })
      })

      const plain = gsap.utils.toArray(root.querySelectorAll('[data-reveal]:not([data-reveal="clip"])'))
      if (plain.length) {
        gsap.set(plain, { opacity: 0, y: 24 })
        ScrollTrigger.batch(plain, {
          start: 'top 96%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.055,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
              overwrite: true,
            }),
        })
      }

      gsap.utils.toArray(root.querySelectorAll('[data-reveal="clip"]')).forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.25,
            ease: 'expo.inOut',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        )
        const media = el.querySelector('img')
        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.14 },
            {
              scale: 1,
              duration: 1.4,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            },
          )
        }
      })

      if (!coarse) {
        gsap.utils.toArray(root.querySelectorAll('[data-parallax]')).forEach((el) => {
          const amt = parseFloat(el.dataset.parallax) || 0.08
          gsap.fromTo(
            el,
            { yPercent: -amt * 100 },
            {
              yPercent: amt * 100,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      }
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
  return scope
}
