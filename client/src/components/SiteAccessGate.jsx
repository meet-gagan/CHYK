import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { ComingSoonPage } from '../pages/ComingSoonPage';

const COMING_SOON_PATHS = ['/coming-soon', '/comming-soon', '/launch', '/teaser'];

export function SiteAccessGate({ children }) {
  const { isLive, loading } = useSiteSettings();
  const location = useLocation();
  const pathname = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';

  const effectiveIsLive = Boolean(isLive);

  if (pathname.startsWith('/admin') || pathname.startsWith('/subadmin')) {
    return children;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#161a33] flex flex-col items-center justify-center text-amber-200">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-light tracking-widest text-[#efe8dc]">CHINMAYA MISSION ADONI</p>
      </div>
    );
  }

  const isComingSoonRoute = COMING_SOON_PATHS.includes(pathname);

  if (!effectiveIsLive) {
    if (isComingSoonRoute) {
      return <ComingSoonPage />;
    }
    return <Navigate to="/coming-soon" replace />;
  }

  if (effectiveIsLive && isComingSoonRoute) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default SiteAccessGate;
