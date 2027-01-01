import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import { HomePage } from './pages/HomePage';

const RegistrationPage = lazy(() => import('./pages/RegistrationPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const MyActivityPage = lazy(() => import('./pages/MyActivityPage'));
const VerifyPassPage = lazy(() => import('./pages/VerifyPassPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const YourThoughtsPage = lazy(() => import('./pages/YourThoughtsPage'));
const VideosPage = lazy(() => import('./pages/VideosPage'));
const RouteMapPage = lazy(() => import('./pages/RouteMapPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const WellnessCentersPage = lazy(() => import('./pages/WellnessCentersPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
import { MarathonComingSoonPage } from './pages/MarathonComingSoonPage';

import { MarathonSiteSettingsProvider } from './context/MarathonSiteSettingsContext';
import { MarathonSiteAccessGate } from './components/MarathonSiteAccessGate';
import { useAuth } from './context/AuthContext';
import { RegistrationAuthModal } from './components/auth/RegistrationAuthModal';

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-3 border-[var(--orange)] border-t-transparent animate-spin" />
    </div>
  );
}

const EMPTY_PREFILL = {};

function MarathonLayout() {
  const { authModalState, closeAuthModal } = useAuth();

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[var(--orange)] selection:text-white w-full max-w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-grow pt-[104px] lg:pt-[118px] w-full max-w-full overflow-x-hidden">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />

      <RegistrationAuthModal
        isOpen={Boolean(authModalState?.isOpen)}
        onClose={closeAuthModal}
        initialMode={authModalState?.mode || 'signup'}
        prefill={authModalState?.prefill || EMPTY_PREFILL}
        onAuthSuccess={authModalState?.onAuthSuccess}
        pendingAction={authModalState?.pendingAction || 'REGISTER_NOW'}
        redirectUrl={authModalState?.redirectUrl || '/register'}
      />
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        try {
          const el = document.querySelector(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        } catch {
        }
      }, 50);
      return () => clearTimeout(timer);
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MarathonSiteSettingsProvider>
          <Router>
            <ScrollToTop />
            <MarathonSiteAccessGate>
              <Routes>
                <Route path="/coming-soon" element={<MarathonComingSoonPage />} />
                <Route path="/comming-soon" element={<MarathonComingSoonPage />} />
                <Route path="/launch" element={<MarathonComingSoonPage />} />
                <Route path="/teaser" element={<MarathonComingSoonPage />} />

                <Route element={<MarathonLayout />}>
                  <Route path="/" element={<HomePage />} />

                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/about-us" element={<AboutPage />} />
                  <Route path="/about-the-marathon" element={<AboutPage />} />
                  <Route path="/about-the-mini-marathon" element={<AboutPage />} />

                  <Route path="/faqs" element={<FaqPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/lets-connect" element={<Navigate to="/faqs" replace />} />
                  <Route path="/contact" element={<Navigate to="/faqs" replace />} />

                  <Route path="/udaan" element={<VideosPage />} />
                  <Route path="/videos" element={<VideosPage />} />

                  <Route path="/wellness-centers" element={<WellnessCentersPage />} />
                  <Route path="/wellness" element={<WellnessCentersPage />} />

                  <Route path="/your-thoughts" element={<YourThoughtsPage />} />
                  <Route path="/story-board" element={<YourThoughtsPage />} />
                  <Route path="/storyboard" element={<YourThoughtsPage />} />

                  <Route path="/route-map" element={<RouteMapPage />} />
                  <Route path="/route" element={<RouteMapPage />} />
                  <Route path="/marathon-map" element={<RouteMapPage />} />
                  <Route path="/mini-marathon-map" element={<RouteMapPage />} />

                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/terms-and-conditions" element={<TermsPage />} />
                  <Route path="/terms-conditions" element={<TermsPage />} />

                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

                  <Route path="/register" element={<RegistrationPage />} />

                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />

                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-activity"
                    element={
                      <ProtectedRoute>
                        <MyActivityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-registrations"
                    element={
                      <ProtectedRoute>
                        <MyActivityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-passes"
                    element={
                      <ProtectedRoute>
                        <MyActivityPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="/verify-pass/:passId" element={<VerifyPassPage />} />
                  <Route path="/pass/:passId/verify" element={<VerifyPassPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MarathonSiteAccessGate>
          </Router>
        </MarathonSiteSettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
