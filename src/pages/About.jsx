import { Link } from 'react-router-dom'
import RibbonType from '../motion/RibbonType.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, useSeo } from '../components/ui.jsx'
import { brand, founder, img } from '../data/site.js'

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

      <section id="founder" className="section section--ivory founder" aria-labelledby="founder-title">
        <div className="container two-up founder__grid">
          <figure className="two-up__media founder__photo" data-reveal="clip">
            <img src={founder.photo} alt={`${founder.name}, founder of Leaf Professional Salon and Spa`} loading="lazy" decoding="async" />
          </figure>
          <div>
            <Eyebrow>Our founder · Since {brand.since}</Eyebrow>
            <h2 id="founder-title" className="display" data-split>
              Meet {founder.name}.
            </h2>
            <p className="founder__tagline" data-reveal>Leaf® Professional Salon and Spa — {brand.tagline}</p>
            <p className="lede" data-reveal>{founder.intro}</p>
            {founder.story.map((para) => (
              <p key={para.slice(0, 24)} className="founder__para" data-reveal>{para}</p>
            ))}
            <blockquote className="founder__closing" data-reveal>
              {founder.closing.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <footer>
                — {founder.name}
                <br />
                <small>{founder.role} · Since {brand.since}</small>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      <RibbonType text="Grounded   /   Artful   /   Attentive   /   Where beauty meets nature   /" variant="ivory" tilt={-2} />

      <section className="section section--ivory" aria-labelledby="about-guide-title">
        <div className="container difference__grid">
          <div className="difference__head">
            <Eyebrow>Our core values</Eyebrow>
            <h2 id="about-guide-title" className="display" data-split>
              What Leaf stands for.
            </h2>
            <p className="lede" data-reveal>
              Beauty is not just about appearance, but about well-being — so every visit is guided by four simple values.
            </p>
          </div>
          <ul className="pillars pillars--stack">
            {founder.values.map((v, i) => (
              <li key={v} className="pillar" data-reveal>
                <h3>{i + 1}. {v}</h3>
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
