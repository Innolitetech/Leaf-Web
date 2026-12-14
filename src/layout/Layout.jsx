import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import Leafy from './Leafy.jsx'
import { isDemo } from '../lib/backend.js'
import { useSettings } from '../lib/store.jsx'
import { Spinner } from '../components/ui.jsx'

const NO_CTA = ['/contact', '/cart', '/checkout', '/login', '/account', '/dashboard', '/track']

export default function Layout() {
  const { pathname } = useLocation()
  const settings = useSettings()
  const app = pathname.startsWith('/dashboard')
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {settings.notice && !app && <div className="store-notice">{settings.notice}</div>}
      {!app && <Header />}
      <main id="main" className={app ? 'main main--app' : 'main'}>
        <Suspense fallback={<div className="page-loading page-loading--full"><Spinner /></div>}>
          <Outlet />
        </Suspense>
      </main>
      {!app && <Footer cta={!NO_CTA.some((p) => pathname.startsWith(p))} />}
      {!app && <Leafy />}
      {isDemo && !app && (
        <div className="demo-ribbon" title="Firebase is not configured — orders and accounts are stored in this browser only.">
          Demo mode
        </div>
      )}
    </>
  )
}
