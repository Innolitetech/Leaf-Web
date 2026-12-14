import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, CartProvider, ToastProvider, useAuth } from './lib/store.jsx'
import { SmoothScroll } from './motion/SmoothScroll.jsx'
import LogoLoader from './motion/LogoLoader.jsx'
import RibbonTrail from './motion/RibbonTrail.jsx'
import Layout from './layout/Layout.jsx'
import Home from './pages/Home.jsx'
import { Spinner } from './components/ui.jsx'
import { STAFF_ROLES } from './data/roles.js'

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
const Account = lazy(() => import('./pages/Account.jsx'))
const Dashboard = lazy(() => import('./dashboard/Dashboard.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const Loading = () => (
  <div className="page-loading">
    <Spinner />
  </div>
)

/** Gate a route by sign-in and (optionally) role. */
function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={STAFF_ROLES.includes(user.role) ? '/dashboard' : '/account'} replace />
  return children
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <SmoothScroll>
            <LogoLoader />
            <RibbonTrail />
            <Suspense fallback={<Loading />}>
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
                  <Route path="login/:role" element={<Login />} />
                  <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
                  <Route path="dashboard/*" element={<RequireAuth roles={STAFF_ROLES}><Dashboard /></RequireAuth>} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </SmoothScroll>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
