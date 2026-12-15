import { lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, CartProvider, ToastProvider, useAuth } from './lib/store.jsx'
import { SmoothScroll } from './motion/SmoothScroll.jsx'
import LogoLoader from './motion/LogoLoader.jsx'
import RibbonTrail from './motion/RibbonTrail.jsx'
import Layout from './layout/Layout.jsx'
import Home from './pages/Home.jsx'
import { Spinner } from './components/ui.jsx'
import { portalPath } from './data/roles.js'

const Services = lazy(() => import('./pages/Services.jsx'))
const Bridal = lazy(() => import('./pages/Bridal.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const Shop = lazy(() => import('./pages/Shop.jsx'))
const Product = lazy(() => import('./pages/Product.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const OrderPlaced = lazy(() => import('./pages/OrderPlaced.jsx'))
const Track = lazy(() => import('./pages/Track.jsx'))
const Muhurtham = lazy(() => import('./pages/Muhurtham.jsx'))
const Academy = lazy(() => import('./pages/Academy.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const OwnerPortal = lazy(() => import('./portals/OwnerPortal.jsx'))
const AdminPortal = lazy(() => import('./portals/AdminPortal.jsx'))
const PackerPortal = lazy(() => import('./portals/PackerPortal.jsx'))
const UserPortal = lazy(() => import('./portals/UserPortal.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const Loading = () => (
  <div className="page-loading page-loading--full">
    <Spinner />
  </div>
)

/** Gate a route by sign-in and (optionally) role. */
function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={portalPath(user.role)} replace />
  return children
}

/** Redirect signed-in users from legacy /account or /dashboard routes to their dedicated portal. */
function PortalRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={portalPath(user.role)} replace />
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <SmoothScroll>
            <LogoLoader />
            <RibbonTrail />
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="services" element={<Services />} />
                <Route path="bridal" element={<Bridal />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="shop" element={<Shop />} />
                <Route path="shop/:id" element={<Product />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
                <Route path="order/:code" element={<RequireAuth><OrderPlaced /></RequireAuth>} />
                <Route path="track" element={<Track />} />
                <Route path="muhurtham" element={<Muhurtham />} />
                <Route path="academy" element={<Academy />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="login" element={<Login />} />
                <Route path="login/*" element={<Navigate to="/login" replace />} />
                <Route path="owner/*" element={<RequireAuth roles={['owner']}><OwnerPortal /></RequireAuth>} />
                <Route path="admin/*" element={<RequireAuth roles={['admin']}><AdminPortal /></RequireAuth>} />
                <Route path="packer/*" element={<RequireAuth roles={['packer']}><PackerPortal /></RequireAuth>} />
                <Route path="user/*" element={<RequireAuth roles={['user']}><UserPortal /></RequireAuth>} />
                <Route path="account" element={<PortalRedirect />} />
                <Route path="dashboard/*" element={<PortalRedirect />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </SmoothScroll>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
