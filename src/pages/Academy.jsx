import { Link } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { academy, academyCourses, brand, img } from '../data/site.js'

/** Leaf Academy — Coming Soon editorial preview (no Matrix ASCII shader or neon chrome). */
export default function Academy() {
  useSeo({
    title: 'Leaf Academy — Coming soon',
    description: 'Leaf Academy — Coming Soon. Exciting beauty and grooming training updates coming soon from Leaf Professional Salon & Spa, Madurai.',
    path: '/academy',
  })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--academy">
      <section className="page-hero page-hero--forest academy-hero">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow light>{academy.launch ? `Launching ${academy.launch}` : 'Training · Coming soon'}</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              {academy.heading}
            </h1>
            <p className="lede lede--light" data-reveal>
              {academy.teaser}
            </p>
            <div className="btn-row" data-reveal>
              <a className="btn btn--gold" href="#academy-contact">{academy.button}</a>
              <Link className="btn btn--ghost" to="/services">Explore salon services</Link>
            </div>
            <div id="academy-contact" className="academy-contact" data-reveal>
              <p>For early interest, call or WhatsApp:</p>
              <ul>
                {brand.phones.map((ph) => (
                  <li key={ph.tel}>
                    <a href={`tel:${ph.tel}`}>{ph.display}</a>
                    <a className="academy-contact__wa" href={`https://wa.me/${ph.wa}?text=${encodeURIComponent('Hi Leaf, I would like updates about Leaf Academy.')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="academy-hero__media" data-reveal="clip">
            <div className="frame frame--arch">
              <img src={img.team} alt="Stylists guiding hands-on technique inside the salon" decoding="async" data-parallax="0.06" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="academy-tracks-title">
        <div className="container">
          <div className="split-head">
            <div>
              <Eyebrow>Planned tracks</Eyebrow>
              <h2 id="academy-tracks-title" className="display" data-split>
                Three focused areas of study.
              </h2>
            </div>
            <p className="lede" data-reveal>
              Practical, studio-led training rooted in consultation, hygiene and real salon technique. Call or WhatsApp us to hear first when batches open.
            </p>
          </div>
          <ul className="academy-tracks">
            {academyCourses.map((c) => (
              <li key={c.title} className="academy-track" data-reveal>
                <span className="academy-track__state">Coming soon</span>
                <h3>{c.title}</h3>
                <p>{c.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
