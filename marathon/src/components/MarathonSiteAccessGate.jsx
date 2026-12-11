import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { useMarathonSiteSettings } from '../context/MarathonSiteSettingsContext';
import { MarathonComingSoonPage } from '../pages/MarathonComingSoonPage';
import { getAdminToken } from '../services/api';

const COMING_SOON_PATHS = ['/coming-soon', '/comming-soon', '/launch', '/teaser'];

export function MarathonSiteAccessGate({ children }) {
  const { isLive, toggleLive } = useMarathonSiteSettings();
  const location = useLocation();
  const pathname = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';

  const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';

  // Keep Vercel deployments and local dev always accessible regardless of DB coming-soon toggle
  const isVercelLiveDomain =
    hostname.includes('chyk.vercel.app') ||
    hostname.includes('vercel.app') ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1';

  const effectiveIsLive = isVercelLiveDomain ? true : Boolean(isLive);

  if (pathname.startsWith('/admin') || pathname.startsWith('/verify-pass') || pathname.startsWith('/pass/')) {
    return (
      <>
        {children}
        <AdminStatusToggle isLive={effectiveIsLive} onToggle={toggleLive} />
      </>
    );
  }

  const isComingSoonRoute = COMING_SOON_PATHS.includes(pathname);

  if (!effectiveIsLive) {
    if (isComingSoonRoute) {
      return (
        <>
          <MarathonComingSoonPage />
          <AdminStatusToggle isLive={effectiveIsLive} onToggle={toggleLive} />
        </>
      );
    }
    return <Navigate to="/coming-soon" replace />;
  }

  if (effectiveIsLive && isComingSoonRoute) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      {children}
      <AdminStatusToggle isLive={effectiveIsLive} onToggle={toggleLive} />
    </>
  );
}

function AdminStatusToggle({ isLive, onToggle }) {
  const hasAdmin = Boolean(getAdminToken());
  const [isUpdating, setIsUpdating] = React.useState(false);

  if (!hasAdmin) return null;

  const handleToggle = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      await onToggle();
    } catch (err) {
      alert('Failed to toggle mini-marathon status: ' + (err?.message || 'Unknown error'));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[999999] flex items-center gap-2 bg-[#07162D] border border-orange-500/40 text-white px-3 py-2 rounded-full shadow-2xl backdrop-blur-md text-xs font-mono">
      <span className="flex items-center gap-1.5">
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            isLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
          }`}
        />
        <span className="font-semibold text-slate-200">
          Mini-Marathon: <strong className={isLive ? 'text-emerald-400' : 'text-amber-300'}>{isLive ? 'LIVE' : 'COMING SOON'}</strong>
        </span>
      </span>
      <button
        type="button"
        onClick={handleToggle}
        disabled={isUpdating}
        className="ml-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] border border-white/20 transition-all cursor-pointer disabled:opacity-50"
      >
        {isUpdating ? '...' : isLive ? 'Switch to Coming Soon' : 'Switch to Live'}
      </button>
    </div>
  );
}

export default MarathonSiteAccessGate;

