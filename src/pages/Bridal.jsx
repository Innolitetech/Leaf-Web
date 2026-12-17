import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../motion/gsap.js'
import { usePageMotion } from '../motion/reveal.jsx'
import { isCoarsePointer, prefersReducedMotion } from '../motion/SmoothScroll.jsx'
import RibbonType from '../motion/RibbonType.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { img, occasions, packages } from '../data/site.js'

const occasionImages = [img.bridal, img.brushes, img.colour, img.facial, img.manicure, img.barber]

/** Occasion list with a cursor-following image preview on desktop fine pointers. */
function OccasionHover() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  useGSAP(
    () => {
      if (prefersReducedMotion() || isCoarsePointer()) return
      const el = root.current
      const preview = el?.querySelector('.occ-preview')
      if (!preview) return
      const xTo = gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3.out' })
      const yTo = gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3.out' })
      let rect = el.getBoundingClientRect()
      const sync = () => {
        rect = el.getBoundingClientRect()
      }
      const ro = new ResizeObserver(sync)
      ro.observe(el)
      const move = (e) => {
        xTo(e.clientX - rect.left)
        yTo(e.clientY - rect.top)
      }
      el.addEventListener('pointerenter', sync)
      el.addEventListener('pointermove', move, { passive: true })
      return () => {
        ro.disconnect()
        el.removeEventListener('pointerenter', sync)
        el.removeEventListener('pointermove', move)
      }
    },
    { scope: root },
  )
  return (
    <div className="occ" ref={root}>
      <ul className="occ__list">
        {occasions.map((o, i) => (
          <li key={o} onPointerEnter={() => setActive(i)} data-reveal>
            <span className="occ__name">{o}</span>
            <Link to={`/contact?service=${encodeURIComponent(o)}`} className="occ__cta">
              Enquire
            </Link>
          </li>
        ))}
      </ul>
      <div className="occ-preview" aria-hidden="true">
        {occasionImages.map((src, i) => (
          <img key={i} src={src} alt="" className={i === active ? 'is-active' : ''} loading="lazy" decoding="async" />
        ))}
      </div>
    </div>
  )
}

export default function Bridal() {
  useSeo({
    title: 'Bridal & Groom',
    description: 'Bridal, reception, engagement and baby shower makeup, saree draping & pre-pleating and groom makeovers at Leaf Professional Salon & Spa, Madurai.',
    path: '/bridal',
  })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--bridal">
      <section className="page-hero page-hero--forest">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow light>Bridal &amp; groom</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              Your special day, thoughtfully prepared.
            </h1>
            <p className="lede lede--light" data-reveal>
              From traditional bridal and reception makeup to refined groom grooming, Leaf brings calm, attentive artistry to life’s milestone celebrations.
            </p>
            <div className="btn-row" data-reveal>
              <Link to="/contact?service=Bridal%20%26%20Groom" className="btn btn--gold">Enquire about makeovers</Link>
              <Link to="/muhurtham" className="btn btn--ghost">Muhurtham calendar</Link>
            </div>
          </div>
          <div className="page-hero__collage">
            <div className="frame frame--arch collage__a" data-reveal="clip">
              <img src={img.bridal} alt="Bridal preparation details" decoding="async" />
            </div>
            <div className="frame collage__b" data-reveal="clip">
              <img src={img.barber} alt="Groom grooming and styling" decoding="async" />
            </div>
          </div>
        </div>
      </section>

      <section id="packages" className="section section--ivory-deep" aria-labelledby="pkg-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Packages</Eyebrow>
              <h2 id="pkg-title" className="display" data-split>
                Bridal, groom &amp; occasion packages.
              </h2>
            </div>
            <p className="lede" data-reveal>
              Every package can be adjusted to your ceremony schedule. Pricing is shared after a short consultation where it isn’t listed.
            </p>
          </div>
          <ul className="pkg-grid">
            {packages.map((p) => (
              <li key={p.slug} className="pkg" data-reveal>
                <span className="pkg__for">{p.for}</span>
                <h3>{p.name}</h3>
                <ul className="pkg__list">
                  {p.includes.map((x) => <li key={x}>{x}</li>)}
                </ul>
                <dl className="svc-meta pkg__meta">
                  <div><dt>Price</dt><dd>{p.price || 'On consultation'}</dd></div>
                  <div><dt>Duration</dt><dd>{p.duration || 'Planned with you'}</dd></div>
                  <div><dt>Trial / consultation</dt><dd>{p.consultation}</dd></div>
                  <div><dt>Note</dt><dd>{p.notes}</dd></div>
                </dl>
                <Link className="btn btn--emerald" to={`/contact?service=${encodeURIComponent(p.name)}`}>
                  Enquire about this package
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="occ-title">
        <div className="container">
          <Eyebrow>Occasion services</Eyebrow>
          <h2 id="occ-title" className="display" data-split>
            Tailored looks for every ceremony.
          </h2>
          <OccasionHover />
        </div>
      </section>

      <RibbonType text="Bridal   /   Reception   /   Engagement   /   Baby Shower   /   Saree Pre-Pleating   /   Groom   /" variant="gold" tilt={2.5} />

      <section className="section section--forest" aria-labelledby="groom-title">
        <div className="container two-up">
          <div className="two-up__media">
            <img src={img.beard} alt="Groom beard sculpting and preparation" loading="lazy" decoding="async" />
          </div>
          <div className="window window--dark" data-reveal>
            <Eyebrow light>Groom makeovers</Eyebrow>
            <h2 id="groom-title" className="display display--sm display--light">
              Refined grooming for your important days.
            </h2>
            <p className="lede lede--light">
              Clean haircuts, beard detailing, skin preparation and finishing designed to feel natural and confident under ceremony lighting.
            </p>
            <Link className="btn btn--gold" to="/contact?service=Groom%20makeovers">Plan a groom makeover</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
