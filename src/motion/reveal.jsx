import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP } from './gsap.js'
import { prefersReducedMotion } from './SmoothScroll.jsx'

/**
 * Page-level choreography. Attach the returned ref to a page root and mark
 * elements with:
 *   data-reveal            → fade + rise when scrolled into view (batched)
 *   data-reveal="clip"     → image curtain wipe
 *   data-split             → headline split into lines that rise from a mask
 *   data-parallax="0.15"   → scrubbed vertical drift (fraction of its height)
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

      root.querySelectorAll('[data-split]').forEach((el) => {
        // autoSplit re-splits after webfonts load / resize so line breaks stay correct.
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              rotate: 2.5,
              duration: 1.25,
              stagger: 0.09,
              ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        })
      })

      const plain = gsap.utils.toArray(root.querySelectorAll('[data-reveal]:not([data-reveal="clip"])'))
      gsap.set(plain, { opacity: 0, y: 42 })
      ScrollTrigger.batch(plain, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', overwrite: true }),
      })

      gsap.utils.toArray(root.querySelectorAll('[data-reveal="clip"]')).forEach((el) => {
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.5,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
        const media = el.querySelector('img')
        if (media) gsap.fromTo(media, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
      })

      gsap.utils.toArray(root.querySelectorAll('[data-parallax]')).forEach((el) => {
        const amt = parseFloat(el.dataset.parallax) || 0.15
        gsap.fromTo(el, { yPercent: -amt * 100 }, { yPercent: amt * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
  return scope
}
