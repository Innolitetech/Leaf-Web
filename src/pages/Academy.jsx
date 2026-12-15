import { Link } from 'react-router-dom'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { academyCourses, img } from '../data/site.js'

/** Leaf Academy — Coming Soon editorial preview (no Matrix ASCII shader or neon chrome). */
export default function Academy() {
  useSeo({
    title: 'Leaf Academy — Coming soon',
    description: 'Leaf Academy, the beauty learning space from Leaf Professional Salon & Spa in Madurai, is coming soon.',
    path: '/academy',
  })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--academy">
      <section className="page-hero page-hero--forest academy-hero">
        <div className="container page-hero__grid">
          <div>
            <Eyebrow light>Leaf Academy · Coming soon</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              Learn the craft of modern beauty.
            </h1>
            <p className="lede lede--light" data-reveal>
              Leaf is preparing a dedicated training studio in Madurai for aspiring stylists and makeup artists. Curriculum, batch dates and admissions will be announced once finalised.
            </p>
            <div className="btn-row" data-reveal>
              <Link className="btn btn--gold" to="/contact?topic=academy">Register interest</Link>
              <Link className="btn btn--ghost" to="/services">Explore salon services</Link>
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
              Practical, studio-led training rooted in consultation, hygiene and real salon technique. Leave your details on the Contact page to hear first when batches open.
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
