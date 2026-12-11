import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { siteSettingsService } from '../services/api';

const SiteSettingsContext = createContext();

const CACHE_KEY = 'cached_chinmaya_site_is_live';

const getInitialLiveStatus = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached !== null) {
      return JSON.parse(cached);
    }
  } catch {}
  return true;
};

const persistCachedStatus = (live) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(live));
  } catch {}
};

const requestLiveStatus = async () => {
  const response = await siteSettingsService.getStatus();
  if (response && response.data) {
    const live = Boolean(response.data.isLive);
    persistCachedStatus(live);
    return live;
  }
  return null;
};

export const SiteSettingsProvider = ({ children }) => {
  const [isLive, setIsLive] = useState(getInitialLiveStatus);
  const [loading, setLoading] = useState(() => {
    try {
      return localStorage.getItem(CACHE_KEY) === null;
    } catch {
      return false;
    }
  });
  const [error, setError] = useState(null);

  const fetchSiteStatus = useCallback(async () => {
    try {
      const live = await requestLiveStatus();
      if (live !== null) {
        setIsLive(live);
      }
      setError(null);
    } catch (err) {
      console.warn('[SiteSettings] Failed to fetch site status, using default (true):', err);
      setIsLive(true);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    requestLiveStatus()
      .then((live) => {
        if (cancelled) return;
        if (live !== null) {
          setIsLive(live);
        }
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('[SiteSettings] Failed to fetch site status, using default (true):', err);
        setIsLive(true);
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    // Never keep the site blocked behind a full-screen loader for more than 1.5s
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const toggleLive = async () => {
    try {
      const response = await siteSettingsService.toggleStatus();
      if (response && response.data) {
        const live = Boolean(response.data.isLive);
        setIsLive(live);
        persistCachedStatus(live);
        return live;
      }
    } catch (err) {
      console.error('[SiteSettings] Failed to toggle live status:', err);
      throw err;
    }
  };

  const updateLive = async (status) => {
    try {
      const response = await siteSettingsService.updateStatus(status);
      if (response && response.data) {
        const live = Boolean(response.data.isLive);
        setIsLive(live);
        persistCachedStatus(live);
        return live;
      }
    } catch (err) {
      console.error('[SiteSettings] Failed to update live status:', err);
      throw err;
    }
  };

  return (
    <SiteSettingsContext.Provider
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
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider');
  }
  return context;
};
