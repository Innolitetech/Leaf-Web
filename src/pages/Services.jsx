import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import FlexCarousel from '../components/reactbits/FlexCarousel.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { ArrowLink, Eyebrow, useSeo } from '../components/ui.jsx'
import { services, transformations, transformationFilters } from '../data/site.js'

const carouselItems = services.map((s) => ({
  src: s.image,
  alt: s.title,
  title: s.title,
}))

export default function Services() {
  useSeo({
    title: 'Services',
    description: 'Hair styling & blow-dry, keratin, serum-infused facials, waxing, event makeup, spa & body care, grooming and pre-pleated saree service at Leaf, Madurai.',
    path: '/services',
  })
  const { hash } = useLocation()
  const [open, setOpen] = useState(0)
  const [filter, setFilter] = useState('All')
  const page = usePageMotion([filter])
  const shown = filter === 'All' ? transformations : transformations.filter((t) => t.category === filter)

  // Deep link to /services#<slug> opens the matching service panel automatically.
  useEffect(() => {
    if (!hash) return
    const idx = services.findIndex((s) => `#${s.slug}` === hash)
    if (idx !== -1) setOpen(idx)
  }, [hash])

  return (
    <div ref={page} className="page page--services">
      <section className="svc-hero" aria-labelledby="svc-hero-title">
        <div className="svc-hero__carousel">
          <FlexCarousel
            items={carouselItems}
            preset="liquid"
            intro="bloom"
            cardHeight={0.62}
            gap={18}
            radius={18}
            fit="portrait"
            captions={false}
            captureWheel={false}
            autoplay
            interval={5}
          />
        </div>
        <div className="svc-hero__veil" aria-hidden="true" />
        <div className="svc-hero__box">
          <Eyebrow light>Salon &amp; spa menu</Eyebrow>
          <h1 id="svc-hero-title" className="display display--xl display--light" data-split>
            The ritual of feeling like yourself.
          </h1>
          <p className="lede lede--light" data-reveal>
            Drag the reel or scroll below to explore our eight core salon and spa services.
          </p>
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="index-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Service menu</Eyebrow>
              <h2 id="index-title" className="display" data-split>
                Hair, skin, spa and occasion care.
              </h2>
            </div>
            <p className="lede" data-reveal>
              Every service begins with a consultation. Where a price isn’t listed, it’s shared on enquiry so treatments and styling are fitted to your hair and skin.
            </p>
          </div>
          <ul className="svc-index">
            {services.map((s, i) => (
              <li key={s.slug} id={s.slug} className={`svc-row ${open === i ? 'is-open' : ''}`} data-reveal>
                <button
                  type="button"
                  className="svc-row__head"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  <span className="svc-row__title">
                    <small className="svc-row__cat">{s.category}</small>
                    {s.title}
                  </span>
                  <span className="svc-row__short">{s.short}</span>
                  <span className="svc-row__plus" aria-hidden="true" />
                </button>
                <div className="svc-row__body">
                  <div className="svc-row__inner">
                    <div className="svc-row__img" style={{ '--tint': s.tint }}>
                      <img src={s.image} alt={s.title} loading="lazy" decoding="async" />
                    </div>
                    <div>
                      <p className="svc-row__detail">{s.detail}</p>
                      <dl className="svc-meta">
                        <div><dt>Price</dt><dd>{s.price || 'Price on enquiry'}</dd></div>
                        <div><dt>Duration</dt><dd>{s.duration || 'Confirmed at booking'}</dd></div>
                        <div><dt>Who can receive it</dt><dd>{s.who}</dd></div>
                        <div><dt>Good to know</dt><dd>{s.notes}</dd></div>
                      </dl>
                      <div className="btn-row">
                        <Link className="btn btn--emerald" to={`/contact?service=${encodeURIComponent(s.title)}`}>
                          Enquire about this service
                        </Link>
                        {['event-makeup', 'grooming', 'saree-pre-pleating'].includes(s.slug) && (
                          <ArrowLink to="/bridal#packages">View Bridal &amp; Groom packages</ArrowLink>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="transformations" className="section section--ivory-deep" aria-labelledby="tr-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Styling lookbook</Eyebrow>
              <h2 id="tr-title" className="display" data-split>
                Textures, tones and tailored finishes.
              </h2>
            </div>
            <div>
              <p className="lede" data-reveal>
                Explore the finishes and styling directions we tailor during in-salon consultations.
              </p>
            </div>
          </div>
          <div className="filters" role="tablist" aria-label="Filter transformations">
            {transformationFilters.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`filter ${filter === f ? 'is-active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <ul className="tr-grid">
            {shown.map((t, i) => (
              <li key={t.id} className={`tr-card tr-card--${i % 3}`} data-reveal>
                <img src={t.image} alt={t.title} loading="lazy" decoding="async" />
                <div className="tr-card__cap">
                  <span>{t.category}</span>
                  <strong>{t.title}</strong>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
