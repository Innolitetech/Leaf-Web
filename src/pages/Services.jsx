import { useState } from 'react'
import { Link } from 'react-router-dom'
import FlexCarousel from '../components/reactbits/FlexCarousel.jsx'
import Glare from '../components/Glare.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, useSeo } from '../components/ui.jsx'
import { services, transformations, transformationFilters } from '../data/site.js'

const carouselItems = services.map((s) => ({ src: s.image.replace('w=1400', 'w=1100'), alt: s.title, title: s.title, subtitle: s.number }))

export default function Services() {
  useSeo({ title: 'Services', description: 'Haircuts, styling, hair treatments, colour, skin & facial care, bridal makeup, groom makeovers, spa & wellness at Leaf, Madurai.', path: '/services' })
  const [open, setOpen] = useState(null)
  const [filter, setFilter] = useState('All')
  const page = usePageMotion([filter])
  const shown = filter === 'All' ? transformations : transformations.filter((t) => t.category === filter)

  return (
    <div ref={page} className="page page--services">
      {/* Hero bar — FlexCarousel lives BEHIND a 30% emerald rectangle that ignores the pointer,
          so the carousel stays draggable / clickable through it. */}
      <section className="svc-hero" aria-labelledby="svc-hero-title">
        <div className="svc-hero__carousel">
          <FlexCarousel items={carouselItems} preset="liquid" intro="rise" cardHeight={0.62} gap={18} radius={18} fit="portrait" captions={false} captureWheel={false} autoplay interval={5} />
        </div>
        <div className="svc-hero__veil" aria-hidden="true" />
        <div className="svc-hero__box">
          <Eyebrow light>Curated for you</Eyebrow>
          <h1 id="svc-hero-title" className="display display--xl display--light" data-split>
            The ritual of feeling <em>like yourself.</em>
          </h1>
          <p className="lede lede--light" data-reveal>Drag the reel — or scroll on — to explore eight signature services.</p>
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="index-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Signature services</Eyebrow>
              <h2 id="index-title" className="display" data-split>Hair · Skin · Spa · <em>Makeovers</em></h2>
            </div>
            <p className="lede" data-reveal>Discover beauty and grooming experiences designed around your personal style. Prices are shared on enquiry so every service can be fitted to you.</p>
          </div>
          <ol className="svc-index">
            {services.map((s, i) => (
              <li key={s.slug} id={s.slug} className={`svc-row ${open === i ? 'is-open' : ''}`} data-reveal>
                <button className="svc-row__head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  <span className="svc-row__num">{s.number}</span>
                  <span className="svc-row__title">{s.title}</span>
                  <span className="svc-row__short">{s.short}</span>
                  <span className="svc-row__plus" aria-hidden="true" />
                </button>
                <div className="svc-row__body">
                  <div className="svc-row__inner">
                    <div className="svc-row__img" style={{ '--tint': s.tint }}>
                      <Glare>
                        <img src={s.image} alt={s.title} loading="lazy" />
                      </Glare>
                    </div>
                    <div>
                      <p className="svc-row__detail">{s.detail}</p>
                      <div className="btn-row">
                        <Link className="btn btn--emerald" to={`/contact?service=${encodeURIComponent(s.title)}`}>Enquire about this</Link>
                        {(s.slug === 'bridal-makeup' || s.slug === 'groom-makeovers') && <ArrowLink to="/bridal">Bridal &amp; Groom</ArrowLink>}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="transformations" className="section section--ivory-deep" aria-labelledby="tr-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Hair transformation showcase</Eyebrow>
              <h2 id="tr-title" className="display" data-split>
                Every strand. <em>A new story.</em>
              </h2>
            </div>
            <div>
              <p className="lede" data-reveal>A glimpse at the textures, tones and finishes that make a look feel entirely your own.</p>
              <p className="note">Illustrative prototype imagery · Replace with Leaf results</p>
            </div>
          </div>
          <div className="filters" role="tablist" aria-label="Filter transformations">
            {transformationFilters.map((f) => (
              <button key={f} role="tab" aria-selected={filter === f} className={`filter ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
          <ul className="tr-grid">
            {shown.map((t, i) => (
              <li key={t.id} className={`tr-card tr-card--${i % 3}`} data-reveal>
                <Glare>
                  <img src={t.image} alt={t.title} loading="lazy" />
                  <div className="tr-card__cap">
                    <span>{t.category}</span>
                    <strong>{t.title}</strong>
                  </div>
                </Glare>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
