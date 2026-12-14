import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../motion/gsap.js'
import { usePageMotion } from '../motion/reveal.jsx'
import RibbonType from '../motion/RibbonType.jsx'
import Glare from '../components/Glare.jsx'
import BorderTrail from '../components/BorderTrail.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { img, occasions } from '../data/site.js'

const occasionImages = [img.bridal, img.brushes, img.colour, img.facial, img.manicure, img.barber]

/** Occasion list with a cursor-following image preview (desktop). */
function OccasionHover() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  useGSAP(
    () => {
      const preview = root.current.querySelector('.occ-preview')
      const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' })
      const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' })
      const move = (e) => {
        const b = root.current.getBoundingClientRect()
        xTo(e.clientX - b.left)
        yTo(e.clientY - b.top)
      }
      root.current.addEventListener('pointermove', move)
      return () => root.current?.removeEventListener('pointermove', move)
    },
    { scope: root },
  )
  return (
    <div className="occ" ref={root}>
      <ol className="occ__list">
        {occasions.map((o, i) => (
          <li key={o} onPointerEnter={() => setActive(i)} data-reveal>
            <span className="occ__num">{String(i + 1).padStart(2, '0')}</span>
            <span className="occ__name">{o}</span>
            <Link to={`/contact?service=${encodeURIComponent(o)}`} className="occ__cta">Enquire →</Link>
          </li>
        ))}
      </ol>
      <div className="occ-preview" aria-hidden="true">
        {occasionImages.map((src, i) => (
          <img key={i} src={src} alt="" className={i === active ? 'is-active' : ''} loading="lazy" />
        ))}
      </div>
    </div>
  )
}

export default function Bridal() {
  useSeo({ title: 'Bridal & Groom', description: 'Bridal, reception, engagement and baby shower makeup, saree draping & pre-pleating and groom makeovers at Leaf Professional Salon & Spa, Madurai.', path: '/bridal' })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--bridal">
      <section className="page-hero page-hero--forest">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow light>For your important days</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              Your special day, <em>beautifully remembered.</em>
            </h1>
            <p className="lede lede--light" data-reveal>
              From bridal and reception makeup to elegant groom grooming, Leaf offers beauty and styling services for life’s special occasions.
            </p>
            <div className="btn-row" data-reveal>
              <Link to="/contact?service=Bridal%20%26%20Groom" className="btn btn--gold">Enquire about makeovers</Link>
              <Link to="/muhurtham" className="btn btn--ghost">Muhurtham calendar</Link>
            </div>
          </div>
          <div className="page-hero__collage">
            <div className="frame frame--arch collage__a" data-reveal="clip">
              <img src={img.bridal} alt="Bridal details" />
            </div>
            <div className="frame collage__b" data-reveal="clip">
              <img src={img.barber} alt="Groom grooming" />
            </div>
            <span className="tag collage__tag">Occasion edit</span>
          </div>
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="occ-title">
        <div className="container">
          <Eyebrow>Occasion services</Eyebrow>
          <h2 id="occ-title" className="display" data-split>Six ways Leaf <em>gets you ready.</em></h2>
          <OccasionHover />
        </div>
      </section>

      <RibbonType text="Bridal ✦ Reception ✦ Engagement ✦ Baby shower ✦ Saree draping ✦ Groom ✦" variant="gold" tilt={3} />

      <section className="section section--forest" aria-labelledby="groom-title">
        <div className="container two-up">
          <div className="two-up__media">
            <Glare>
              <img src={img.beard} alt="A groom’s beard being shaped" loading="lazy" />
            </Glare>
          </div>
          <div className="window window--dark" data-reveal>
            <BorderTrail size={120} duration={8} />
            <Eyebrow light>Groom makeovers</Eyebrow>
            <h2 id="groom-title" className="display display--sm display--light">Refined grooming <em>for your important days.</em></h2>
            <p className="lede lede--light">Groom makeovers and grooming designed to feel confident, polished and natural.</p>
            <Link className="btn btn--gold" to="/contact?service=Groom%20makeovers">Plan a groom makeover</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
