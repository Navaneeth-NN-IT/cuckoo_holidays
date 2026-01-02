import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Preloader from './components/Preloader'
import Header from './components/Header'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import OfflineDetector from './components/OfflineDetector'
import Home from './pages/Home'
import PackagesPage from './pages/PackagesPage'
import PackageDetails from './pages/PackageDetails'
import TripsPage from './pages/TripsPage'
import TripDetails from './pages/TripDetails'
import Gallery from './pages/Gallery'
import Services from './pages/Services'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import AdminPackages from './pages/AdminPackages'
import PackageForm from './pages/PackageForm'
import PackageMedia from './pages/PackageMedia'
import AdminVehicleOwners from './pages/AdminVehicleOwners'
import AdminVehicles from './pages/AdminVehicles'
import AdminVehicleDetails from './pages/AdminVehicleDetails'
import AdminDrivers from './pages/AdminDrivers'
import AdminActingDrivers from './pages/AdminActingDrivers'
import AdminTrips from './pages/AdminTrips'
import AdminTripDetails from './pages/AdminTripDetails'
import AdminGallery from './pages/AdminGallery'
import AdminReviews from './pages/AdminReviews'
import AdminContacts from './pages/AdminContacts'
import AdminTripPlanning from './pages/AdminTripPlanning'
import AdminFinance from './pages/AdminFinance'
import AdminNarrative from './pages/AdminNarrative'
import AdminHero from './pages/AdminHero'
import AdminLayout from './components/AdminLayout'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import MyTripsPage from './pages/MyTripsPage'
import UserTripDetailsPage from './pages/UserTripDetailsPage'
import JoinTripPage from './pages/JoinTripPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import TermsPage from './pages/TermsPage'
import CancellationPolicyPage from './pages/CancellationPolicyPage'
import NotFoundPage from './pages/NotFoundPage'
import ServerErrorPage from './pages/ServerErrorPage'
import OfflinePage from './pages/OfflinePage'
import ScrollToTop from './components/ScrollToTop'

function RequireAuth({ children }){
  const { user, loading } = useAuth()
  if (loading) return null // Or a loading spinner
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireRole({ role: requiredRole, children }){
  const { role, loading } = useAuth()
  if (loading) return null // Or a loading spinner
  if (requiredRole === 'admin' && role !== 'admin') return <Navigate to="/login" replace />
  if (requiredRole === 'user' && role !== 'user') return <Navigate to="/login" replace />
  return children
}

function RedirectIfAuthenticated({ children }){
  const { user, role, loading } = useAuth()
  if (loading) return null // Or a loading spinner
  if (user) {
    // Redirect logged-in users away from auth pages
    return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />
  }
  return children
}

export default function App(){
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const isAdminPage = location.pathname.startsWith('/admin')
  const { loading: authLoading } = useAuth()
  const [initialLoad, setInitialLoad] = useState(true)

  useEffect(() => {
    // Check if we should skip preloader (for testing)
    const shouldSkip = sessionStorage.getItem('skipPreloader') === 'true';
    const delay = shouldSkip ? 0 : 2000;

    // Simulate minimum loading time for the preloader to be seen and ensure smooth experience
    const timer = setTimeout(() => {
      setInitialLoad(false)
    }, delay)
    return () => clearTimeout(timer)
  }, [])

  const isLoading = initialLoad || authLoading

  return (
    <ErrorBoundary>
      <OfflineDetector>
        <div className="bg-black text-white min-h-screen">
          <ScrollToTop />
          <Preloader loading={isLoading} />
          
          {!isAdminPage && <Header />}
          <main className={isHomePage || isAdminPage ? '' : 'pt-24'}>
            <Routes>
            {/* Admin Routes - Most specific */}
            <Route element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/finance" element={<AdminFinance />} />
              <Route path="/admin/trip-planning" element={<AdminTripPlanning />} />
              <Route path="/admin/packages" element={<AdminPackages />} />
              <Route path="/admin/packages/new" element={<PackageForm />} />
              <Route path="/admin/packages/:id/edit" element={<PackageForm />} />
              <Route path="/admin/packages/:id/media" element={<PackageMedia />} />
              <Route path="/admin/vehicle-owners" element={<AdminVehicleOwners />} />
              <Route path="/admin/vehicles" element={<AdminVehicles />} />
            <Route path="/admin/vehicles/:id" element={<AdminVehicleDetails />} />
            <Route path="/admin/drivers" element={<AdminDrivers />} />
            <Route path="/admin/acting-drivers" element={<AdminActingDrivers />} />
            <Route path="/admin/trips" element={<AdminTrips />} />
            <Route path="/admin/trips/:id" element={<AdminTripDetails />} />
            <Route path="/admin/gallery" element={<AdminGallery />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/contacts" element={<AdminContacts />} />
            <Route path="/admin/narrative" element={<AdminNarrative />} />
            <Route path="/admin/hero" element={<AdminHero />} />
          </Route>
          
          {/* User Routes */}
          <Route path="/user/trips/:tripId" element={<RequireRole role="user"><UserTripDetailsPage/></RequireRole>} />
          <Route path="/my-trips" element={<RequireRole role="user"><MyTripsPage/></RequireRole>} />
          <Route path="/join-trip" element={<RequireRole role="user"><JoinTripPage/></RequireRole>} />
          <Route path="/register" element={<RedirectIfAuthenticated><RegisterPage/></RedirectIfAuthenticated>} />
          <Route path="/login" element={<RedirectIfAuthenticated><LoginPage/></RedirectIfAuthenticated>} />
          
          {/* Package Routes */}
          <Route path="/packages/:id" element={<PackageDetails/>} />
          <Route path="/packages" element={<PackagesPage/>} />
          
          {/* Trip Routes */}
          <Route path="/trips/:id" element={<TripDetails/>} />
          <Route path="/trips" element={<TripsPage/>} />
          
          {/* General Routes */}
          <Route path="/gallery" element={<Gallery/>} />
          <Route path="/about" element={<AboutPage/>} />
          <Route path="/services" element={<Services/>} />
          <Route path="/contact" element={<ContactPage/>} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage/>} />
          <Route path="/terms" element={<TermsPage/>} />
          <Route path="/cancellation" element={<CancellationPolicyPage/>} />
          <Route path="/dashboard" element={<RequireRole role="user"><UserDashboard/></RequireRole>} />
          <Route path="/" element={<Home/>} />
          
          {/* Error Pages */}
          <Route path="/offline" element={<OfflinePage/>} />
          <Route path="/server-error" element={<ServerErrorPage/>} />
          
          {/* Catch-all 404 - Must be last */}
          <Route path="*" element={<NotFoundPage/>} />
        </Routes>
      </main>
      {!isAdminPage && <Footer />}
      </div>
      </OfflineDetector>
    </ErrorBoundary>
  )
}
