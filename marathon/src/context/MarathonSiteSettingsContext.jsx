import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { marathonSiteSettingsService } from '../services/api';

const MarathonSiteSettingsContext = createContext();

const CACHE_KEY = 'cached_marathon_site_is_live';

const getInitialLiveStatus = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached !== null) {
      const parsed = JSON.parse(cached);
      if (typeof parsed === 'boolean') return parsed;
    }
  } catch {}
  return true; // Default optimistic true while fetching
};

export const MarathonSiteSettingsProvider = ({ children }) => {
  const [isLive, setIsLive] = useState(getInitialLiveStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSiteStatus = useCallback(async () => {
    try {
      const response = await marathonSiteSettingsService.getStatus();
      if (response && response.data) {
        const live = Boolean(response.data.isLive);
        setIsLive(live);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(live));
        } catch {}
      }
      setError(null);
    } catch (err) {
      console.warn('[MarathonSiteSettings] Failed to fetch marathon site status, using default (true):', err);
      setIsLive(true);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSiteStatus();

    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        fetchSiteStatus();
      }
    };
    const handleFocusRefresh = () => {
      fetchSiteStatus();
    };

    window.addEventListener('focus', handleFocusRefresh);
    document.addEventListener('visibilitychange', handleVisibilityRefresh);

    // Safety fallback: Never hang on full-screen loader for more than 1.5s
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', handleFocusRefresh);
      document.removeEventListener('visibilitychange', handleVisibilityRefresh);
    };
  }, [fetchSiteStatus]);

  const toggleLive = async () => {
    try {
      const response = await marathonSiteSettingsService.toggleStatus();
      if (response && response.data) {
        const live = Boolean(response.data.isLive);
        setIsLive(live);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(live));
        } catch {}
        return live;
      }
    } catch (err) {
      console.error('[MarathonSiteSettings] Failed to toggle live status:', err);
      throw err;
    }
  };

  const updateLive = async (status) => {
    try {
      const response = await marathonSiteSettingsService.updateStatus(status);
      if (response && response.data) {
        const live = Boolean(response.data.isLive);
        setIsLive(live);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(live));
        } catch {}
        return live;
      }
    } catch (err) {
      console.error('[MarathonSiteSettings] Failed to update live status:', err);
      throw err;
    }
  };

  return (
    <MarathonSiteSettingsContext.Provider
      value={{
        isLive,
        loading,
        error,
        refreshSiteStatus: fetchSiteStatus,
        toggleLive,
        updateLive,
      }}
    >
      {children}
    </MarathonSiteSettingsContext.Provider>
  );
};

export const useMarathonSiteSettings = () => {
  const context = useContext(MarathonSiteSettingsContext);
  if (!context) {
    throw new Error('useMarathonSiteSettings must be used within a MarathonSiteSettingsProvider');
  }
  return context;
};

export default MarathonSiteSettingsContext;
