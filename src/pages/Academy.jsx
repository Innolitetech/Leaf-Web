import { Link } from 'react-router-dom'
import GradientASCII from '../components/reactbits/GradientASCII.jsx'
import BorderTrail from '../components/BorderTrail.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { prefersReducedMotion } from '../motion/SmoothScroll.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { academyCourses } from '../data/site.js'

/** Leaf Academy — Coming Soon only (no course or admission setup in this scope). */
export default function Academy() {
  useSeo({ title: 'Leaf Academy — Coming soon', description: 'Leaf Academy, the beauty learning space from Leaf Professional Salon & Spa in Madurai, is coming soon.', path: '/academy' })
  const page = usePageMotion()
  return (
    <div ref={page} className="page page--academy">
      <section className="academy-soon">
        <div className="academy-soon__bg" aria-hidden="true">
          <GradientASCII colors={['#10b981', '#84cc16']} shape="rise" cellSize={16} density={0.85} glyphOpacity={0.8} glow={0.35} flow={0.45} speed={prefersReducedMotion() ? 0 : 0.8} gradientOpacity={0.55} grain={0.06} mouseInteraction clickEffect="wave" characters=" .:-=+*leafLEAF" />
        </div>
        <div className="academy-soon__veil" aria-hidden="true" />
        <div className="container academy-soon__inner">
          <Eyebrow light>Leaf Academy</Eyebrow>
          <h1 className="display display--xxl display--light" data-split>
            Learn the art <em>of beauty.</em>
          </h1>
          <p className="academy-soon__badge" data-reveal><span /> Coming soon</p>
          <p className="lede lede--light" data-reveal>
            Leaf is preparing a space to explore beauty and salon training. Course details, batches and admissions will be announced here when they are confirmed.
          </p>
          <ul className="academy-soon__tracks" data-reveal>
            {academyCourses.map((c) => (
              <li key={c.number} className="window window--glass">
                <BorderTrail size={70} duration={7 + Number(c.number.slice(1))} />
                <span>{c.number}</span>
                <strong>{c.title}</strong>
                <small>Being planned · subject to confirmation</small>
              </li>
            ))}
          </ul>
          <div className="btn-row" data-reveal>
            <Link className="btn btn--gold" to="/contact?topic=academy">Ask to be notified</Link>
            <Link className="btn btn--glass" to="/services">Explore salon services</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
