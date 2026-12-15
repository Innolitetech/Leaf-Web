import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Eyebrow } from '../components/ui.jsx'

/**
 * Pre-footer closing invitation — architectural botanical card without SaaS
 * dials, neon washes or spinning border beams.
 */
export default function CtaRing() {
  const id = useId().replace(/:/g, '')
  return (
    <section className="cta-invite" aria-labelledby={`cta-${id}`}>
      <div className="container">
        <div className="cta-invite__card">
          <div className="cta-invite__copy">
            <Eyebrow>Visit or enquire</Eyebrow>
            <h2 id={`cta-${id}`} className="display display--sm">
              Ready when you are.
            </h2>
            <p className="lede">
              Share what you have in mind and our stylists will help you choose the right treatment, occasion look or home-care ritual.
            </p>
          </div>
          <div className="cta-invite__actions">
            <Link className="btn btn--emerald btn--lg" to="/contact">Send an enquiry</Link>
            <Link className="btn btn--outline btn--lg" to="/shop">Shop salon care</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
