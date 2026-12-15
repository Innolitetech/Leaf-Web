import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AnnouncementBar from './AnnouncementBar.jsx'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Spinner } from '../components/ui.jsx'

const PORTAL_PREFIXES = ['/owner', '/admin', '/packer', '/user', '/dashboard']
const NO_CTA = ['/contact', '/cart', '/checkout', '/login', '/account', '/track', '/order', ...PORTAL_PREFIXES]

export default function Layout() {
  const { pathname } = useLocation()
  const isPortal = PORTAL_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {!isPortal && <AnnouncementBar />}
      {!isPortal && <Header />}
      <main id="main" className={isPortal ? 'main main--app' : 'main'}>
        <Suspense fallback={<div className="page-loading page-loading--full"><Spinner /></div>}>
          <Outlet />
        </Suspense>
      </main>
      {!isPortal && <Footer cta={!NO_CTA.some((p) => pathname.startsWith(p))} />}
    </>
  )
}
