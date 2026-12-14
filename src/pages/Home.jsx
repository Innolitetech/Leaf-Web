import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { usePageMotion } from '../motion/reveal.jsx'
import { prefersReducedMotion } from '../motion/SmoothScroll.jsx'
import { onIntroDone } from '../motion/LogoLoader.jsx'
import SpectralTiles from '../motion/SpectralTiles.jsx'
import RibbonType from '../motion/RibbonType.jsx'
import Glare from '../components/Glare.jsx'
import BorderTrail from '../components/BorderTrail.jsx'
import { ArrowLink, Eyebrow, ProductMedia, useSeo } from '../components/ui.jsx'
import { heroMedia, img, occasions, pillars, services, testimonials, testimonialLabel } from '../data/site.js'
import { inr } from '../data/products.js'
import { useCart, useMuhurtham, useProducts } from '../lib/store.jsx'

function Hero() {
  const root = useRef(null)
  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const q = gsap.utils.selector(root)
      if (!reduced) {
        gsap.set(q('.hero__line > span'), { yPercent: 115 })
        gsap.set(q('.hero__fade'), { opacity: 0, y: 24 })
        gsap.set(q('.hero__window'), { scale: 0.94, borderRadius: 40 })
        onIntroDone(() => {
          const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
          tl.to(q('.hero__window'), { scale: 1, borderRadius: 28, duration: 1.8, ease: 'expo.inOut' }, 0)
            .to(q('.hero__line > span'), { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.55)
            .to(q('.hero__fade'), { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.9)
        })

        // parallax window: the frame eases back as you leave, the film drifts slower than the copy
        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to(q('.hero__window'), { scale: 0.9, borderRadius: 56, yPercent: 6, ease: 'none', scrollTrigger: st })
        gsap.to(q('.hero__media'), { yPercent: 16, scale: 1.08, ease: 'none', scrollTrigger: st })
        gsap.to(q('.hero__content'), { yPercent: -28, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '70% top' } })
        gsap.to(q('.hero__side'), { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '30% top' } })
      }
    },
    { scope: root },
  )

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <div className="hero__window">
        <div className="hero__media">
          <SpectralTiles video={heroMedia.video} image={heroMedia.poster} tileSize={76} />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__content">
          <p className="hero__eyebrow hero__fade">Leaf Professional Salon &amp; Spa</p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line"><span>Where beauty</span></span>
            <span className="hero__line"><span><em>meets nature.</em></span></span>
          </h1>
          <p className="hero__copy hero__fade">
            Discover professional hair, skin, beauty and wellness services at Leaf — your destination for confidence, care and transformation.
          </p>
          <div className="hero__ctas hero__fade">
            <Link className="btn btn--gold btn--lg" to="/services">Explore Our Services</Link>
            <Link className="btn btn--glass btn--lg" to="/shop">Shop Leaf care</Link>
          </div>
        </div>
        <p className="hero__side hero__side--left" aria-hidden="true">Madurai, Tamil Nadu</p>
        <a className="hero__side hero__side--right hero__scroll" href="#about">
          <span>Scroll to explore</span>
          <i aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

function ServicesRail() {
  const root = useRef(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const track = root.current.querySelector('.rail__track')
        const distance = () => track.scrollWidth - window.innerWidth + 64
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
        })
        gsap.utils.toArray(track.querySelectorAll('.svc-card__img img')).forEach((im) => {
          gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: im.closest('.svc-card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
        })
        const bar = root.current.querySelector('.rail__progress i')
        gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="rail section--forest" ref={root} aria-labelledby="svc-title">
      <div className="rail__head container">
        <div>
          <Eyebrow light>Signature services</Eyebrow>
          <h2 id="svc-title" className="display display--light" data-split>
            The ritual of feeling <em>like yourself.</em>
          </h2>
        </div>
        <p className="lede lede--light" data-reveal>Discover beauty and grooming experiences designed around your personal style.</p>
      </div>
      <div className="rail__viewport">
        <ul className="rail__track">
          {services.map((s) => (
            <li key={s.slug} className="svc-card" style={{ '--tint': s.tint }}>
              <Link to={`/services#${s.slug}`} className="svc-card__link">
                <div className="svc-card__img">
                  <Glare>
                    <img src={s.image} alt="" loading="eager" decoding="async" />
                  </Glare>
                </div>
                <div className="svc-card__body">
                  <span className="svc-card__num">{s.number}</span>
                  <h3>{s.title}</h3>
                  <p>{s.short}</p>
                  <span className="svc-card__cta">Explore service <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="container rail__foot">
        <span>Hair · Skin · Spa · Makeovers</span>
        <span className="rail__progress" aria-hidden="true"><i /></span>
        <ArrowLink to="/contact" light>Enquire for pricing</ArrowLink>
      </div>
    </section>
  )
}

function ShopPicks() {
  const products = useProducts()
  const { add } = useCart()
  const picks = (products || []).slice(0, 4)
  return (
    <section className="section section--ivory shop-picks" aria-labelledby="shop-title">
      <div className="container">
        <div className="split-head">
          <div>
            <Eyebrow>The Leaf shop</Eyebrow>
            <h2 id="shop-title" className="display" data-split>
              Salon care, <em>for the days between.</em>
            </h2>
          </div>
          <div data-reveal>
            <p className="lede">Ten carefully chosen hair and skin essentials. Add them to your bag, send an order request — Leaf confirms it with you on WhatsApp.</p>
            <ArrowLink to="/shop">Shop all products</ArrowLink>
          </div>
        </div>
        <ul className="product-grid product-grid--4">
          {picks.map((p) => (
            <li key={p.id} className="product-card" data-reveal>
              <BorderTrail size={80} duration={8} />
              <Link to={`/shop/${p.id}`} className="product-card__media">
                <Glare>
                  <ProductMedia product={p} />
                </Glare>
              </Link>
              <div className="product-card__body">
                <span className="product-card__cat">{p.category}</span>
                <h3><Link to={`/shop/${p.id}`}>{p.name}</Link></h3>
                <div className="product-card__row">
                  <span className="price">{inr(p.price)}</span>
                  <button className="btn btn--emerald btn--sm" onClick={() => add(p)} disabled={!p.stock}>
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
  const dates = (useMuhurtham() || []).filter((d) => d.date >= new Date().toISOString().slice(0, 10)).slice(0, 3)
  return (
    <section className="section section--sage dates-strip" aria-labelledby="dates-title">
      <div className="container dates-strip__inner">
        <div>
          <Eyebrow>Muhurtham calendar</Eyebrow>
          <h2 id="dates-title" className="display display--sm" data-split>
            Auspicious dates, <em>approved by Leaf.</em>
          </h2>
          <ArrowLink to="/muhurtham">See the full calendar</ArrowLink>
        </div>
        <ul className="dates-strip__list">
          {dates.length === 0 && <li className="date-chip date-chip--empty">Dates will be published by Leaf soon.</li>}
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
    description: 'Leaf Professional Salon & Spa — premium hair, skin, beauty and wellness experiences in Madurai. Explore services, bridal & groom makeovers and the Leaf shop.',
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
              <img src={img.interiorMirrors} alt="A calm, light-filled salon interior" loading="lazy" />
            </div>
            <figcaption className="caption-badge" data-reveal>
              <span>01</span> A calm space for your next chapter.
            </figcaption>
          </figure>
          <div className="experience__copy">
            <Eyebrow>The Leaf Experience</Eyebrow>
            <h2 id="exp-title" className="display" data-split>
              Beauty, care <em>&amp; confidence.</em>
            </h2>
            <p className="lede" data-reveal>
              At Leaf Professional Salon &amp; Spa, beauty is more than a service. It is an experience built around care, comfort and professional attention. From everyday grooming to special occasion makeovers, Leaf brings together beauty and wellness in one welcoming space.
            </p>
            <div className="experience__foot" data-reveal>
              <ArrowLink to="/services">Discover Leaf</ArrowLink>
              <p className="stamp">Hair · Skin · Spa<br />Beauty · Learning</p>
            </div>
          </div>
        </div>
      </section>

      <RibbonType text="Hair ✦ Skin ✦ Spa ✦ Bridal ✦ Groom ✦ Muhurtham ✦ Leaf shop ✦" />

      <ServicesRail />

      <ShopPicks />

      <section className="section section--forest bridal-teaser" aria-labelledby="bridal-title">
        <div className="container bridal-teaser__grid">
          <div className="bridal-teaser__media">
            <div className="frame frame--arch" data-reveal="clip">
              <img src={img.bridal} alt="Bridal bouquet and gown details" loading="lazy" data-parallax="0.08" />
            </div>
            <span className="tag">Occasion edit</span>
          </div>
          <div>
            <Eyebrow light>For your important days</Eyebrow>
            <h2 id="bridal-title" className="display display--light" data-split>
              Your special day, <em>beautifully remembered.</em>
            </h2>
            <p className="lede lede--light" data-reveal>
              From bridal and reception makeup to elegant groom grooming, Leaf offers beauty and styling services for life’s special occasions.
            </p>
            <ol className="occasion-list" data-reveal>
              {occasions.map((o, i) => (
                <li key={o}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {o}
                </li>
              ))}
            </ol>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--gold" to="/bridal">Explore Bridal Looks</Link>
              <Link className="btn btn--ghost" to="/muhurtham">Muhurtham dates</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory difference" aria-labelledby="diff-title">
        <div className="container difference__grid">
          <div className="difference__head">
            <Eyebrow>Why Leaf</Eyebrow>
            <h2 id="diff-title" className="display" data-split>
              The Leaf <em>difference.</em>
            </h2>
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

      <NextDates />

      <section className="section section--champagne quotes" aria-labelledby="quotes-title">
        <div className="container">
          <Eyebrow>Words of appreciation</Eyebrow>
          <h2 id="quotes-title" className="visually-hidden">Testimonials</h2>
          <ul className="quotes__list">
            {testimonials.map((q, i) => (
              <li key={i} data-reveal>
                <blockquote>“{q}”</blockquote>
                <small>{testimonialLabel}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
