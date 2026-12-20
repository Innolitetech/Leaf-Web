import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../motion/gsap.js'
import { usePageMotion } from '../motion/reveal.jsx'
import { prefersReducedMotion } from '../motion/SmoothScroll.jsx'
import { onIntroDone } from '../motion/LogoLoader.jsx'
import SpectralTiles from '../motion/SpectralTiles.jsx'
import RibbonType from '../motion/RibbonType.jsx'
import { ArrowLink, Eyebrow, ProductMedia, useSeo } from '../components/ui.jsx'
import { featuredServices, heroMedia, img, occasions, pillars, services } from '../data/site.js'
import { inr } from '../data/products.js'
import { useCart, useMuhurtham, useProducts, useToast } from '../lib/store.jsx'

function Hero() {
  const root = useRef(null)
  const poster =
    typeof window !== 'undefined' && window.innerWidth < 768 ? heroMedia.posterMobile : heroMedia.poster

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const q = gsap.utils.selector(root)
      if (!reduced) {
        gsap.set(q('.hero__line > span'), { yPercent: 112 })
        gsap.set(q('.hero__fade'), { opacity: 0, y: 20 })
        gsap.set(q('.hero__window'), { scale: 0.96, borderRadius: 34 })
        onIntroDone(() => {
          const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
          tl.to(q('.hero__window'), { scale: 1, borderRadius: 24, duration: 1.4, ease: 'expo.inOut' }, 0)
            .to(q('.hero__line > span'), { yPercent: 0, duration: 1.25, stagger: 0.09 }, 0.35)
            .to(q('.hero__fade'), { opacity: 1, y: 0, duration: 0.95, stagger: 0.07 }, 0.65)
        })

        const mm = gsap.matchMedia()
        mm.add('(min-width: 768px)', () => {
          const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
          gsap.to(q('.hero__window'), { scale: 0.93, borderRadius: 44, yPercent: 5, ease: 'none', scrollTrigger: st })
          gsap.to(q('.hero__media'), { yPercent: 14, scale: 1.06, ease: 'none', scrollTrigger: st })
          gsap.to(q('.hero__content'), { yPercent: -24, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '72% top' } })
          gsap.to(q('.hero__side'), { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '30% top' } })
        })
        return () => mm.revert()
      }
    },
    { scope: root },
  )

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <div className="hero__window">
        <div className="hero__media">
          <SpectralTiles video={heroMedia.video} image={poster} tileSize={78} />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__content">
          <h1 id="hero-title" className="hero__title">
            <span className="visually-hidden">Leaf Professional Salon &amp; Spa — </span>
            <span className="hero__line"><span>Crafting confidence,</span></span>
            <span className="hero__line"><span><em>care &amp; natural beauty.</em></span></span>
          </h1>
          <p className="hero__copy hero__fade">
            <strong>Leaf Professional Salon &amp; Spa · Since 2016</strong>
            <br />
            Unisex | Natural | Trusted — Personalized salon, skin, makeup, and spa care with safe, high-quality products and a warm, family-like experience.
          </p>
          <div className="hero__ctas hero__fade">
            <Link className="btn btn--gold btn--lg" to="/contact">Book Appointment</Link>
            <Link className="btn btn--glass btn--lg" to="/services">Explore Services</Link>
          </div>
        </div>
        <p className="hero__side hero__side--left" aria-hidden="true">Madurai, Tamil Nadu</p>
        <Link className="hero__side hero__side--right hero__scroll" to="/#about">
          <span>Scroll</span>
          <i aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

function ServicesRail() {
  const root = useRef(null)
  useGSAP(
    () => {
      const vp = root.current.querySelector('.rail__viewport')
      const bar = root.current.querySelector('.rail__progress i')
      if (!vp) return
      const reduced = prefersReducedMotion()
      const max = () => Math.max(0, vp.scrollWidth - vp.clientWidth)
      let target = vp.scrollLeft

      const sync = () => {
        if (bar) gsap.set(bar, { scaleX: max() ? vp.scrollLeft / max() : 0 })
      }
      // Only while the pointer is over the cards: turn vertical wheel into
      // horizontal browsing. At either end, let the page scroll on as normal.
      const onWheel = (e) => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vp.clientWidth : 1
        const dy = e.deltaY * unit
        const m = max()
        if (!gsap.isTweening(vp)) target = vp.scrollLeft
        if ((dy > 0 && target >= m - 1) || (dy < 0 && target <= 1)) return
        e.preventDefault()
        e.stopPropagation()
        target = Math.min(m, Math.max(0, target + dy))
        if (reduced) vp.scrollLeft = target
        else gsap.to(vp, { scrollLeft: target, duration: 0.55, ease: 'power3.out', overwrite: true })
      }
      vp.addEventListener('wheel', onWheel, { passive: false })
      vp.addEventListener('scroll', sync, { passive: true })
      window.addEventListener('resize', sync)
      sync()
      return () => {
        vp.removeEventListener('wheel', onWheel)
        vp.removeEventListener('scroll', sync)
        window.removeEventListener('resize', sync)
      }
    },
    { scope: root },
  )
  return (
    <section className="rail section--forest" ref={root} aria-labelledby="svc-title">
      <div className="rail__head container">
        <div>
          <Eyebrow light>Signature services</Eyebrow>
          <h2 id="svc-title" className="display display--light" data-split>
            The ritual of feeling like yourself.
          </h2>
        </div>
        <p className="lede lede--light" data-reveal>
          Thoughtful hair, skin, spa and occasion services tailored to your personal style.
        </p>
      </div>
      <div className="container">
        <ul className="occasion-list featured-services" data-reveal aria-label="Main services">
          {featuredServices.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div className="rail__viewport" tabIndex={0} aria-label="Signature services — scroll or use arrow keys to browse">
        <ul className="rail__track">
          {services.map((s) => (
            <li key={s.slug} className="svc-card" style={{ '--tint': s.tint }}>
              <Link to={`/services#${s.slug}`} className="svc-card__link">
                <div className="svc-card__img">
                  <img src={s.image} alt={s.title} loading="lazy" decoding="async" />
                </div>
                <div className="svc-card__body">
                  <h3>{s.title}</h3>
                  <p>{s.short}</p>
                  <span className="svc-card__cta">View details</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="container rail__foot">
        <span className="rail__hint">Hover &amp; scroll, or swipe, to browse</span>
        <span className="rail__progress" aria-hidden="true"><i /></span>
        <ArrowLink to="/services" light>View all services</ArrowLink>
      </div>
    </section>
  )
}

function ShopPicks() {
  const products = useProducts()
  const { add } = useCart()
  const toast = useToast()
  const picks = (products || []).slice(0, 4)
  return (
    <section className="section section--ivory shop-picks" aria-labelledby="shop-title">
      <div className="container">
        <div className="split-head">
          <div>
            <Eyebrow>The Leaf shop</Eyebrow>
            <h2 id="shop-title" className="display" data-split>
              Salon care for the days between.
            </h2>
          </div>
          <div data-reveal>
            <p className="lede">
              Hair and skin essentials selected by our stylists. Send an order request online and we confirm delivery with you on WhatsApp.
            </p>
            <ArrowLink to="/shop">Shop all products</ArrowLink>
          </div>
        </div>
        <ul className="product-grid product-grid--4">
          {picks.map((p) => (
            <li key={p.id} className="product-card" data-reveal>
              <Link to={`/shop/${p.id}`} className="product-card__media">
                <ProductMedia product={p} />
              </Link>
              <div className="product-card__body">
                <span className="product-card__cat">{p.category}</span>
                <h3><Link to={`/shop/${p.id}`}>{p.name}</Link></h3>
                <div className="product-card__row">
                  <span className="price">{inr(p.price)}</span>
                  <button
                    type="button"
                    className="btn btn--emerald btn--sm"
                    onClick={() => (add(p), toast(`${p.name} added to your bag`))}
                    disabled={!p.stock}
                  >
                    {p.stock ? 'Add to bag' : 'Sold out'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function NextDates() {
  const today = new Date().toISOString().slice(0, 10)
  const dates = (useMuhurtham() || []).filter((d) => d.date >= today).slice(0, 3)
  return (
    <section className="section section--sage dates-strip" aria-labelledby="dates-title">
      <div className="container dates-strip__inner">
        <div>
          <Eyebrow>Muhurtham calendar</Eyebrow>
          <h2 id="dates-title" className="display display--sm" data-split>
            Upcoming auspicious dates.
          </h2>
          <p className="lede dates-strip__lede">
            Reference dates published by Leaf to help you plan bridal and groom preparation early.
          </p>
          <ArrowLink to="/muhurtham">Open the full calendar</ArrowLink>
        </div>
        <ul className="dates-strip__list">
          {dates.length === 0 && <li className="date-chip date-chip--empty">Upcoming dates will be published here soon.</li>}
          {dates.map((d) => {
            const dt = new Date(d.date + 'T00:00:00')
            return (
              <li key={d.id} className="date-chip" data-reveal>
                <span className="date-chip__day">{dt.getDate()}</span>
                <span className="date-chip__meta">
                  <strong>{dt.toLocaleDateString('en-IN', { month: 'long', weekday: 'long' })}</strong>
                  <small>{d.label}</small>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  useSeo({
    title: '',
    description: 'Leaf Professional Salon & Spa — hair, skin, spa, bridal and groom services in Madurai, plus Leaf’s salon-care shop.',
    path: '/',
  })
  const page = usePageMotion()

  return (
    <div ref={page} className="page page--home">
      <Hero />

      <section id="about" className="section section--ivory experience" aria-labelledby="exp-title">
        <div className="container experience__grid">
          <figure className="experience__media">
            <div className="frame" data-reveal="clip">
              <img src={img.interiorMirrors} alt="Light-filled styling mirrors inside the salon" loading="lazy" decoding="async" />
            </div>
          </figure>
          <div className="experience__copy">
            <Eyebrow>The Leaf experience</Eyebrow>
            <h2 id="exp-title" className="display" data-split>
              Beauty, care and quiet confidence.
            </h2>
            <p className="lede" data-reveal>
              At Leaf Professional Salon &amp; Spa, every appointment is built around unhurried care, comfort and attentive technique. From everyday haircuts and restorative spa rituals to wedding makeovers, beauty and wellness meet under one roof.
            </p>
            <div className="experience__foot" data-reveal>
              <ArrowLink to="/about">Read our story</ArrowLink>
              <ArrowLink to="/services">Browse services</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <RibbonType text="Hair Care   /   Skin & Beauty   /   Bridal & Event Makeup   /   Body & Spa   /   Grooming   /" />

      <ServicesRail />

      <ShopPicks />

      <section className="section section--forest bridal-teaser" aria-labelledby="bridal-title">
        <div className="container bridal-teaser__grid">
          <div className="bridal-teaser__media">
            <div className="frame frame--arch" data-reveal="clip">
              <img src={img.bridal} alt="Bridal preparation and occasion styling details" loading="lazy" decoding="async" data-parallax="0.08" />
            </div>
          </div>
          <div>
            <Eyebrow light>Bridal &amp; groom</Eyebrow>
            <h2 id="bridal-title" className="display display--light" data-split>
              Prepared with calm for your most important days.
            </h2>
            <p className="lede lede--light" data-reveal>
              From traditional bridal and reception looks to refined groom grooming, our team plans every detail around your attire, lighting and schedule.
            </p>
            <ul className="occasion-list" data-reveal>
              {occasions.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--gold" to="/bridal">Explore bridal &amp; groom</Link>
              <Link className="btn btn--ghost" to="/muhurtham">View Muhurtham dates</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory difference" aria-labelledby="diff-title">
        <div className="container difference__grid">
          <div className="difference__head">
            <Eyebrow>Why Leaf</Eyebrow>
            <h2 id="diff-title" className="display" data-split>
              The Leaf difference.
            </h2>
            <p className="lede" data-reveal>
              Considered technique, personal consultations and a calm studio built around your comfort.
            </p>
          </div>
          <ul className="pillars">
            {pillars.map((p) => (
              <li key={p.title} className="pillar" data-reveal>
                <h3>{p.title}</h3>
                <p>{p.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NextDates />
    </div>
  )
}
