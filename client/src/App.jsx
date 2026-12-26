import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { SiteAccessGate } from './components/SiteAccessGate';
import { Navbar } from './components/Navbar';
import { ScrollingAnnouncementBanner } from './components/ScrollingAnnouncementBanner';
import { Footer } from './components/Footer';
import { FloatingGeneralEnquiry } from './components/FloatingGeneralEnquiry';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ChinmayaMissionAdoniPage } from './pages/ChinmayaMissionAdoniPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { WhoAreWePage } from './pages/WhoAreWePage';
import { LetsConnectPage } from './pages/LetsConnectPage';
import { ChinmayaSanjeevarayaTemplePage } from './pages/ChinmayaSanjeevarayaTemplePage';
import { SriShanthaMamleshwaraSwamiTemplePage } from './pages/SriShanthaMamleshwaraSwamiTemplePage';
import { MagaMasamPoojaluPage } from './pages/MagaMasamPoojaluPage';
import { GalleryPage } from './pages/GalleryPage';
import { FolderDetailsPage } from './pages/FolderDetailsPage';
import { SupportOurMissionPage } from './pages/SupportOurMissionPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { TermsPage } from './pages/TermsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';

import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';

import { ProfilePage } from './pages/ProfilePage';
import { MyActivityPage } from './pages/MyActivityPage';

import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SubAdminLoginPage } from './pages/SubAdminLoginPage';
import { SubAdminDashboardPage } from './pages/SubAdminDashboardPage';

const MARATHON_PORTAL_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5175'
    : (import.meta.env.VITE_MARATHON_URL || 'https://marathon.chinmayamissionadoni.org');

function MarathonPortalRedirect({ path = '' }) {
  useEffect(() => {
    window.location.href = `${MARATHON_PORTAL_URL}${path}`;
  }, [path]);

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-10 h-10 border-4 border-[var(--orange)] border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-sm font-bold text-[var(--text-primary)]">
        Redirecting to Anti-Drug Marathon Run 2027 Portal...
      </p>
      <a
        href={`${MARATHON_PORTAL_URL}${path}`}
        className="mt-3 text-xs font-bold text-[var(--orange)] underline"
      >
        Click here if not redirected automatically
      </a>
    </div>
  );
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[var(--orange)] selection:text-white w-full max-w-full overflow-x-hidden bg-white">
      <Navbar />
      <main className="flex-grow pt-16 md:pt-20 w-full max-w-full overflow-x-hidden">
        <ScrollingAnnouncementBanner />
        <Outlet />
      </main>
      <Footer />
      <FloatingGeneralEnquiry />
    </div>
  );
}

const ROUTE_TITLES = {
  '/': 'Home | Chinmaya Mission, Adoni',
  '/home': 'Home | Chinmaya Mission, Adoni',
  '/gallery': 'Gallery | Chinmaya Mission, Adoni',
  '/gallery/': 'Gallery | Chinmaya Mission, Adoni',
  '/images': 'Gallery | Chinmaya Mission, Adoni',
  '/sacred-gallery': 'Gallery | Chinmaya Mission, Adoni',
  '/lets-connect': "Let's Connect | Chinmaya Mission, Adoni",
  '/lets-connect/': "Let's Connect | Chinmaya Mission, Adoni",
  '/activities': 'Activities | Chinmaya Mission, Adoni',
  '/activities/': 'Activities | Chinmaya Mission, Adoni',
  '/events': 'Activities | Chinmaya Mission, Adoni',
  '/chinmaya-mission-adoni': 'Chinmaya Mission, Adoni',
  '/who-we-are': 'Who We Are | Chinmaya Mission',
  '/who-are-we': 'Who We Are | Chinmaya Mission',
  '/chinmaya-sanjeevaraya-temple': 'Chinmaya Sanjeevaraya Temple | Chinmaya Mission',
  '/ssmt': 'Shri Shantamalleshwara Swami Temple | Chinmaya Mission',
  '/ssmt/': 'Shri Shantamalleshwara Swami Temple | Chinmaya Mission',
  '/magha-masam-poojalu': 'Magha Masam Shiva Pooja – 30 Days of Sri Rudra Parayanam | Chinmaya Mission',
  '/magha-masam-poojalu/': 'Magha Masam Shiva Pooja – 30 Days of Sri Rudra Parayanam | Chinmaya Mission',
  '/support-our-mission': 'Support Our Mission | Chinmaya Mission',
  '/login': 'Sign In | Chinmaya Mission, Adoni',
  '/signup': 'Sign Up | Chinmaya Mission, Adoni',
  '/profile': 'Profile | Chinmaya Mission, Adoni',
  '/privacy': 'Privacy Policy • Chinmaya Mission, Adoni',
  '/privacy-policy': 'Privacy Policy • Chinmaya Mission, Adoni',
  '/terms': 'Terms & Conditions • Chinmaya Mission, Adoni',
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const matchedTitle = ROUTE_TITLES[pathname] || ROUTE_TITLES[pathname.replace(/\/$/, '')];
    if (matchedTitle) {
      document.title = matchedTitle;
    }

    if (hash) {
      const timer = setTimeout(() => {
        try {
          const el = document.querySelector(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        } catch {}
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

const SSMTRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/ssmt${location.search}${location.hash}`} replace />;
};

const MaghaMasamRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/magha-masam-poojalu${location.search}${location.hash}`} replace />;
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          <Router>
            <ScrollToTop />
            <SiteAccessGate>
              <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/chinmaya-mission-adoni" element={<ChinmayaMissionAdoniPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/about-us" element={<AboutPage />} />
              <Route path="/aboutus" element={<AboutPage />} />
              <Route path="/about-me" element={<AboutPage />} />
              <Route path="/events" element={<ActivitiesPage />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/who-are-we" element={<WhoAreWePage />} />
              <Route path="/who-we-are" element={<WhoAreWePage />} />
              <Route path="/whoarewe" element={<WhoAreWePage />} />
              <Route path="/lets-connect" element={<LetsConnectPage />} />
              <Route path="/support-our-mission" element={<SupportOurMissionPage />} />
              <Route path="/support-mission" element={<SupportOurMissionPage />} />
              <Route path="/supportourmission" element={<SupportOurMissionPage />} />
              
              <Route path="/chinmaya-sanjeevaraya-temple" element={<ChinmayaSanjeevarayaTemplePage />} />
              <Route path="/chinmaya-sanjeevaraya" element={<ChinmayaSanjeevarayaTemplePage />} />
              <Route path="/sanjeevaraya-temple" element={<ChinmayaSanjeevarayaTemplePage />} />
              <Route path="/ssmt" element={<SriShanthaMamleshwaraSwamiTemplePage />} />
              <Route path="/ssmt/" element={<SriShanthaMamleshwaraSwamiTemplePage />} />
              <Route path="/sswt" element={<SSMTRedirect />} />
              <Route path="/sswt/" element={<SSMTRedirect />} />
              <Route path="/shri-shantamalleshwara-swami-temple" element={<SSMTRedirect />} />
              <Route path="/shri-shantamalleshwara-swami-temple/" element={<SSMTRedirect />} />
              <Route path="/sri-shantha-mamleshwara-swami-temple" element={<SSMTRedirect />} />
              <Route path="/sri-shantha-mamleshwara-swami-temple/" element={<SSMTRedirect />} />
              <Route path="/shantamalleshwara-temple" element={<SSMTRedirect />} />
              <Route path="/shanta-malleshwara-temple" element={<SSMTRedirect />} />
              <Route path="/magha-masam-poojalu" element={<MagaMasamPoojaluPage />} />
              <Route path="/magha-masam-poojalu/" element={<MagaMasamPoojaluPage />} />
              <Route path="/maga-masam-poojalu" element={<MaghaMasamRedirect />} />
              <Route path="/maga-masam-poojalu/" element={<MaghaMasamRedirect />} />
              
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/gallery/" element={<GalleryPage />} />
              <Route path="/gallery/:slug" element={<FolderDetailsPage />} />
              <Route path="/gallery/:slug/" element={<FolderDetailsPage />} />
              <Route path="/images" element={<GalleryPage />} />
              <Route path="/images/:slug" element={<FolderDetailsPage />} />
              <Route path="/image" element={<GalleryPage />} />
              <Route path="/image/:slug" element={<FolderDetailsPage />} />
              <Route path="/sacred-gallery" element={<GalleryPage />} />
              <Route path="/sacred-gallery/:slug" element={<FolderDetailsPage />} />
              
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
                path="/account"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-account"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <ProfilePage initialTab="bookings" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-seva-bookings"
                element={
                  <ProtectedRoute>
                    <ProfilePage initialTab="bookings" />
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

              <Route path="/register" element={<MarathonPortalRedirect path="/register" />} />
              <Route path="/route-map" element={<MarathonPortalRedirect path="/route-map" />} />
              <Route path="/route" element={<MarathonPortalRedirect path="/route-map" />} />
              <Route path="/marathon-map" element={<MarathonPortalRedirect path="/route-map" />} />
              <Route path="/your-thoughts" element={<MarathonPortalRedirect path="/your-thoughts" />} />
              <Route path="/story-board" element={<MarathonPortalRedirect path="/your-thoughts" />} />
              <Route path="/storyboard" element={<MarathonPortalRedirect path="/your-thoughts" />} />
              <Route path="/udaan" element={<MarathonPortalRedirect path="/udaan" />} />
              <Route path="/videos" element={<MarathonPortalRedirect path="/udaan" />} />
              <Route path="/wellness-centers" element={<MarathonPortalRedirect path="/wellness-centers" />} />
              <Route path="/wellness" element={<MarathonPortalRedirect path="/wellness-centers" />} />
              <Route path="/about-the-marathon" element={<MarathonPortalRedirect path="/about" />} />
              <Route path="/marathon-about" element={<MarathonPortalRedirect path="/about" />} />

              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms-and-conditions" element={<TermsPage />} />
              <Route path="/terms-conditions" element={<TermsPage />} />

              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            </Route>

            <Route path="/coming-soon" element={<ComingSoonPage />} />
            <Route path="/comming-soon" element={<ComingSoonPage />} />
            <Route path="/launch" element={<ComingSoonPage />} />
            <Route path="/teaser" element={<ComingSoonPage />} />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/subadmin/login" element={<SubAdminLoginPage />} />

            <Route
              path="/subadmin"
              element={
                <ProtectedRoute requireSubAdmin={true}>
                  <SubAdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/bookings"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="bookings">
                  <SubAdminDashboardPage defaultTab="bookings" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/registrations"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="registrations">
                  <SubAdminDashboardPage defaultTab="registrations" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/gallery"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="gallery">
                  <SubAdminDashboardPage defaultTab="gallery" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/story-board"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="story_board">
                  <SubAdminDashboardPage defaultTab="story_board" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/storyboard"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="story_board">
                  <SubAdminDashboardPage defaultTab="story_board" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/lets-connect"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="lets_connect">
                  <SubAdminDashboardPage defaultTab="lets_connect" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/committee-members"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="committee_members">
                  <SubAdminDashboardPage defaultTab="committee_members" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subadmin/committee"
              element={
                <ProtectedRoute requireSubAdmin={true} requiredPermission="committee_members">
                  <SubAdminDashboardPage defaultTab="committee_members" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="STATS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="STATS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/story-board"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="STORY_BOARD" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/storyboard"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="STORY_BOARD" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="USERS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/roles"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="ROLES" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/role"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="ROLES" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="ADMIN_PROFILE" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/registrations"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="REGISTRATIONS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/event-config"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="EVENT_CONFIG" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/gallery"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="GALLERY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/gallery-management"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="GALLERY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/images"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="IMAGES" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/home"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="HOME_PAGE" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/marathon-images"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="MARATHON_IMAGES" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/videos"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="VIDEOS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/udaan"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="VIDEOS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/banners"
              element={<Navigate to="/admin" replace />}
            />
            <Route
              path="/admin/general-enquiry"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="GENERAL_ENQUIRY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/general-enquiries"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="GENERAL_ENQUIRY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/enquiries"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="GENERAL_ENQUIRY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/lets-connect"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="LETS_CONNECT" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/volunteering"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="VOLUNTEERING" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="BOOKINGS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/seva-bookings"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="BOOKINGS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/donations"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="BOOKINGS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/footer"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="FOOTER_CMS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/committee-members"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="COMMITTEE_MEMBERS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/committee"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="COMMITTEE_MEMBERS" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/terms-privacy"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="TERMS_PRIVACY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/terms"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="TERMS_PRIVACY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/privacy"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="TERMS_PRIVACY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tc-and-pp"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="TERMS_PRIVACY" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/update-content"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="UPDATE_CONTENT" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="UPDATE_CONTENT" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/change-password"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboardPage defaultTab="PASSWORD" />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/chinmaya-mission-adoni" replace />} />
          </Routes>
        </SiteAccessGate>
      </Router>
    </SiteSettingsProvider>
  </AuthProvider>
</ThemeProvider>
  );
}

export default App;
