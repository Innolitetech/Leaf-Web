import { Link } from 'react-router-dom'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import RibbonType from '../motion/RibbonType.jsx'

export default function NotFound() {
  useSeo({ title: 'Page not found', noindex: true })
  return (
    <div className="page page--404">
      <section className="section section--forest section--first notfound">
        <div className="container">
          <Eyebrow light>404</Eyebrow>
          <h1 className="display display--xxl display--light">This leaf <em>drifted away.</em></h1>
          <p className="lede lede--light">The page you’re looking for isn’t here. Let’s get you back somewhere calm.</p>
          <div className="btn-row">
            <Link className="btn btn--gold" to="/">Back home</Link>
            <Link className="btn btn--ghost" to="/shop">Visit the shop</Link>
          </div>
        </div>
      </section>
      <RibbonType text="Lost ✦ but beautifully ✦ " variant="gold" />
    </div>
  )
}
