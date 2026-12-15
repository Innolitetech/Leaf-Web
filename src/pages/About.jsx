import { Link } from 'react-router-dom'
import RibbonType from '../motion/RibbonType.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, useSeo } from '../components/ui.jsx'
import { brand, img } from '../data/site.js'

const values = [
  {
    title: 'Calm by design',
    copy: 'A quiet studio rhythm where appointments are unhurried and consultations come before scissors, colour or makeup.',
  },
  {
    title: 'Craft for Madurai’s climate',
    copy: 'Treatments, hair care and long-wear bridal finishes selected to stay fresh, light and comfortable through South Indian heat and long celebrations.',
  },
  {
    title: 'Continuity beyond the chair',
    copy: 'Salon services pair naturally with practical home-care rituals and a future learning space through Leaf Academy.',
  },
]

export default function About() {
  useSeo({
    title: 'About Leaf',
    description: 'Leaf Professional Salon & Spa — a calm Madurai salon where hair, skin, spa, bridal artistry and learning come together.',
    path: '/about',
  })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--about">
      <section className="page-hero page-hero--ivory">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow>About Leaf</Eyebrow>
            <h1 className="display display--xl" data-split>
              A quiet studio for craft and care.
            </h1>
            <p className="lede" data-reveal>
              Leaf Professional Salon &amp; Spa brings together hair styling, restorative treatments, skin care, spa rituals and occasion makeovers in one welcoming Madurai space.
            </p>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--emerald" to="/services">Explore services</Link>
              <ArrowLink to="/contact">Get in touch</ArrowLink>
            </div>
          </div>
          <div className="page-hero__collage">
            <div className="frame frame--arch collage__a" data-reveal="clip">
              <img src={img.luxInterior} alt="Salon sanctuary interior" decoding="async" />
            </div>
            <div className="frame collage__b" data-reveal="clip">
              <img src={img.team} alt="Stylists working attentively with a guest" decoding="async" />
            </div>
          </div>
        </div>
      </section>

      <RibbonType text="Grounded   /   Artful   /   Attentive   /   Where beauty meets nature   /" variant="ivory" tilt={-2} />

      <section className="section section--ivory" aria-labelledby="about-guide-title">
        <div className="container difference__grid">
          <div className="difference__head">
            <Eyebrow>Our approach</Eyebrow>
            <h2 id="about-guide-title" className="display" data-split>
              Built around how you want to feel.
            </h2>
            <p className="lede" data-reveal>
              Whether you are visiting for a routine haircut or preparing for a wedding morning, the experience stays personal and unhurried.
            </p>
          </div>
          <ul className="pillars pillars--stack">
            {values.map((v) => (
              <li key={v.title} className="pillar" data-reveal>
                <h3>{v.title}</h3>
                <p>{v.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--forest" aria-labelledby="about-space-title">
        <div className="container two-up">
          <div className="two-up__media" data-reveal="clip">
            <img src={img.interiorChairs} alt="Quiet styling stations inside Leaf" loading="lazy" decoding="async" />
          </div>
          <div>
            <Eyebrow light>Madurai, Tamil Nadu</Eyebrow>
            <h2 id="about-space-title" className="display display--light" data-split>
              Visit Leaf in Madurai.
            </h2>
            <p className="lede lede--light" data-reveal>
              Reach out on WhatsApp for directions, opening hours or a consultation with our stylists. You can also explore our home-care essentials or register interest in Leaf Academy.
            </p>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--gold" to="/contact">Contact Leaf</Link>
              <Link className="btn btn--ghost" to="/academy">Leaf Academy</Link>
              <ArrowLink to={brand.instagram} light>{brand.instagramHandle}</ArrowLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
