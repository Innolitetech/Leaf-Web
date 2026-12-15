import { Link } from 'react-router-dom'
import { Eyebrow, useSeo } from '../components/ui.jsx'

export default function NotFound() {
  useSeo({ title: 'Page not found', noindex: true })
  return (
    <div className="page page--404">
      <section className="section section--forest section--first notfound">
        <div className="container">
          <Eyebrow light>Error 404</Eyebrow>
          <h1 className="display display--xl display--light">Page not found.</h1>
          <p className="lede lede--light">
            The page you requested does not exist or may have moved. Choose where you would like to go next.
          </p>
          <div className="btn-row">
            <Link className="btn btn--gold" to="/">Return home</Link>
            <Link className="btn btn--ghost" to="/services">Explore services</Link>
            <Link className="btn btn--ghost" to="/shop">Visit the shop</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
