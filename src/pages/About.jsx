import { Link } from 'react-router-dom'
import Glare from '../components/Glare.jsx'
import RibbonType from '../motion/RibbonType.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, useSeo } from '../components/ui.jsx'
import { brand, img, pillars, testimonials, testimonialLabel } from '../data/site.js'

export default function About() {
  useSeo({ title: 'About Leaf', description: 'Leaf Professional Salon & Spa — a premium Madurai salon where beauty, wellness and professional learning meet in one calm, welcoming destination.', path: '/about' })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--about">
      <section className="page-hero page-hero--ivory">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow>The Leaf Experience</Eyebrow>
            <h1 className="display display--xl" data-split>Beauty, care <em>&amp; confidence.</em></h1>
            <p className="lede" data-reveal>
              At Leaf Professional Salon &amp; Spa, beauty is more than a service. It is an experience built around care, comfort and professional attention. From everyday grooming to special occasion makeovers, Leaf brings together beauty and wellness in one welcoming space.
            </p>
            <p className="stamp" data-reveal>Hair · Skin · Spa<br />Beauty · Learning</p>
          </div>
          <div className="page-hero__collage">
            <div className="frame frame--arch collage__a" data-reveal="clip"><img src={img.luxInterior} alt="Salon interior" /></div>
            <div className="frame collage__b" data-reveal="clip"><img src={img.team} alt="Stylists at work" /></div>
          </div>
        </div>
      </section>

      <RibbonType text="Grounded ✦ Artful ✦ Attentive ✦ Where beauty meets nature ✦" variant="ivory" tilt={-2} />

      <section className="section section--ivory">
        <div className="container difference__grid">
          <div className="difference__head">
            <Eyebrow>Why Leaf</Eyebrow>
            <h2 className="display" data-split>The Leaf <em>difference.</em></h2>
            <p className="lede" data-reveal>Professional care, personal attention and a little more room to feel at ease.</p>
          </div>
          <ol className="pillars">
            {pillars.map((p) => (
              <li key={p.number} className="pillar" data-reveal>
                <span className="pillar__num">{p.number}</span>
                <h3>{p.title}</h3>
                <p>{p.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--forest">
        <div className="container two-up">
          <div className="two-up__media"><Glare><img src={img.interiorChairs} alt="Styling stations at a salon" loading="lazy" /></Glare></div>
          <div>
            <Eyebrow light>Where to find us</Eyebrow>
            <h2 className="display display--light" data-split>A calm destination <em>in Madurai.</em></h2>
            <p className="lede lede--light" data-reveal>Leaf Professional Salon &amp; Spa is in {brand.location}. The full address, phone number and opening hours will be shared here once confirmed.</p>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--gold" to="/contact">Contact Leaf</Link>
              <ArrowLink to={brand.instagram} light>{brand.instagramHandle}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--champagne quotes">
        <div className="container">
          <Eyebrow>Words of appreciation</Eyebrow>
          <ul className="quotes__list">
            {testimonials.map((q, i) => (
              <li key={i} data-reveal><blockquote>“{q}”</blockquote><small>{testimonialLabel}</small></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
