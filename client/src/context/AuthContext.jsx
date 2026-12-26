import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  authService,
  AUTH_KEYS,
  getAdminToken,
  getSubAdminToken,
  getUserToken,
} from '../services/api';

const AuthContext = createContext();

const isCurrentTabAdmin = () =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

const isCurrentTabSubAdmin = () =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/subadmin');

const writeUserStorage = (userData, jwtToken) => {
  localStorage.setItem(AUTH_KEYS.USER_USER, JSON.stringify(userData));
  localStorage.setItem(AUTH_KEYS.LEGACY_USER, JSON.stringify(userData));
  if (jwtToken !== undefined) {
    localStorage.setItem(AUTH_KEYS.USER_TOKEN, jwtToken);
    localStorage.setItem(AUTH_KEYS.LEGACY_TOKEN, jwtToken);
  }
};

export const AuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEYS.ADMIN_USER);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const role = (parsed?.role || '').toLowerCase();
      return role === 'admin' ? parsed : null;
    } catch {
      return null;
    }
  });

  const [adminToken, setAdminToken] = useState(() => getAdminToken());

  const [subAdminUser, setSubAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEYS.SUBADMIN_USER);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const role = (parsed?.role || '').toLowerCase();
      return role === 'subadmin' ? parsed : null;
    } catch {
      return null;
    }
  });

  const [subAdminToken, setSubAdminToken] = useState(() => getSubAdminToken());

  const [normalUser, setNormalUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem(AUTH_KEYS.USER_USER) ||
        localStorage.getItem(AUTH_KEYS.LEGACY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [normalToken, setNormalToken] = useState(() => getUserToken());

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (!e.key || e.key === AUTH_KEYS.ADMIN_TOKEN || e.key === AUTH_KEYS.ADMIN_USER) {
        try {
          const savedAdmin = localStorage.getItem(AUTH_KEYS.ADMIN_USER);
          if (savedAdmin) {
            const parsed = JSON.parse(savedAdmin);
            const role = (parsed?.role || '').toLowerCase();
            setAdminUser(role === 'admin' ? parsed : null);
          } else {
            setAdminUser(null);
          }
          setAdminToken(getAdminToken());
        } catch {
          setAdminUser(null);
        }
      }

      if (!e.key || e.key === AUTH_KEYS.SUBADMIN_TOKEN || e.key === AUTH_KEYS.SUBADMIN_USER) {
        try {
          const savedSub = localStorage.getItem(AUTH_KEYS.SUBADMIN_USER);
          if (savedSub) {
            const parsed = JSON.parse(savedSub);
            const role = (parsed?.role || '').toLowerCase();
            setSubAdminUser(role === 'subadmin' ? parsed : null);
          } else {
            setSubAdminUser(null);
          }
          setSubAdminToken(getSubAdminToken());
        } catch {
          setSubAdminUser(null);
        }
      }

      if (
        !e.key ||
        e.key === AUTH_KEYS.USER_TOKEN ||
        e.key === AUTH_KEYS.USER_USER ||
        e.key === AUTH_KEYS.LEGACY_TOKEN ||
        e.key === AUTH_KEYS.LEGACY_USER
      ) {
        try {
          const savedUser =
            localStorage.getItem(AUTH_KEYS.USER_USER) ||
            localStorage.getItem(AUTH_KEYS.LEGACY_USER);
          setNormalUser(savedUser ? JSON.parse(savedUser) : null);
          setNormalToken(getUserToken());
        } catch {
          setNormalUser(null);
        }
      }
    };

    const handleSessionCleared = (e) => {
      const scope = e?.detail?.scope;
      if (scope === 'admin') {
        setAdminUser(null);
        setAdminToken('');
      } else if (scope === 'subadmin') {
        setSubAdminUser(null);
        setSubAdminToken('');
      } else if (scope === 'user') {
        setNormalUser(null);
        setNormalToken('');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('auth_session_cleared', handleSessionCleared);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('auth_session_cleared', handleSessionCleared);
    };
  }, []);

  const isAdminTab = isCurrentTabAdmin();
  const isSubAdminTab = isCurrentTabSubAdmin();
  const activeUser = (isSubAdminTab ? subAdminUser : isAdminTab ? adminUser : normalUser) || null;
  const activeToken = (isSubAdminTab ? subAdminToken : isAdminTab ? adminToken : normalToken) || '';

  const logoutAdmin = useCallback(() => {
    setAdminUser(null);
    setAdminToken('');
    try {
      localStorage.removeItem(AUTH_KEYS.ADMIN_USER);
      localStorage.removeItem(AUTH_KEYS.ADMIN_TOKEN);
    } catch {}
  }, []);

  const logoutSubAdmin = useCallback(() => {
    setSubAdminUser(null);
    setSubAdminToken('');
    try {
      localStorage.removeItem(AUTH_KEYS.SUBADMIN_USER);
      localStorage.removeItem(AUTH_KEYS.SUBADMIN_TOKEN);
    } catch {}
  }, []);

  const logoutUser = useCallback(() => {
    setNormalUser(null);
    setNormalToken('');
    try {
      localStorage.removeItem(AUTH_KEYS.USER_USER);
      localStorage.removeItem(AUTH_KEYS.USER_TOKEN);
      localStorage.removeItem(AUTH_KEYS.LEGACY_USER);
      localStorage.removeItem(AUTH_KEYS.LEGACY_TOKEN);
    } catch {}
  }, []);

  const signup = async (formData) => {
    setLoading(true);
    try {
      const res = await authService.signup(formData);
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...userData } = res.data.data;
        setNormalUser(userData);
        setNormalToken(jwtToken);
        writeUserStorage(userData, jwtToken);
        return { success: true, user: userData, message: res.data.message };
      }
      return { success: false, message: res.data?.message || 'Signup failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to create account. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  const login = async ({ phone, email, password }) => {
    setLoading(true);
    try {
      const res = await authService.login({ phone, email, password });
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...userData } = res.data.data;
        setNormalUser(userData);
        setNormalToken(jwtToken);
        writeUserStorage(userData, jwtToken);
        return { success: true, user: userData, message: res.data.message };
      }
      return { success: false, message: res.data?.message || 'Login failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid credentials. Please check your details.',
      };
    } finally {
      setLoading(false);
    }
  };

  const loginAdmin = async (email, password) => {
    setLoading(true);
    try {
      const res = await authService.loginAdmin({ email, password });
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...adminData } = res.data.data;
        const role = (adminData.role || '').toLowerCase();
        if (role !== 'admin') {
          return {
            success: false,
            message: 'Access denied: Administrator permissions are required.',
          };
        }
        setAdminUser(adminData);
        setAdminToken(jwtToken);
        localStorage.setItem(AUTH_KEYS.ADMIN_USER, JSON.stringify(adminData));
        localStorage.setItem(AUTH_KEYS.ADMIN_TOKEN, jwtToken);
        return { success: true, user: adminData };
      }
      return { success: false, message: res.data?.message || 'Admin authentication failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Admin authentication failed. Please check your credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const loginSubAdmin = async (email, password) => {
    setLoading(true);
    try {
      const res = await authService.loginSubAdmin({ email, password });
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...subAdminData } = res.data.data;
        const role = (subAdminData.role || '').toLowerCase();
        if (role !== 'subadmin') {
          return {
            success: false,
            message: 'Access denied: Sub-admin credentials required.',
          };
        }
        setSubAdminUser(subAdminData);
        setSubAdminToken(jwtToken);
        localStorage.setItem(AUTH_KEYS.SUBADMIN_USER, JSON.stringify(subAdminData));
        localStorage.setItem(AUTH_KEYS.SUBADMIN_TOKEN, jwtToken);
        return { success: true, user: subAdminData };
      }
      return { success: false, message: res.data?.message || 'Sub-admin authentication failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Sub-admin authentication failed. Please check your credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const res = await authService.updateProfile(profileData);
      if (res.data?.success && res.data?.data) {
        const updated = res.data.data;
        setNormalUser((prev) => {
          const next = { ...prev, ...updated };
          writeUserStorage(next);
          return next;
        });
        return { success: true, data: updated, message: res.data.message };
      }
      return { success: false, message: res.data?.message || 'Update failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update profile',
      };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwords) => {
    setLoading(true);
    try {
      const res = await authService.changePassword(passwords);
      return { success: true, message: res.data?.message || 'Password changed successfully' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to change password',
      };
    } finally {
      setLoading(false);
    }
  };

  const refreshAdmin = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await authService.verifySession('admin');
      if (res.data?.success && res.data?.data) {
        const role = (res.data.data.role || '').toLowerCase();
        if (role === 'admin') {
          setAdminUser(res.data.data);
          localStorage.setItem(AUTH_KEYS.ADMIN_USER, JSON.stringify(res.data.data));
        } else {
          logoutAdmin();
        }
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logoutAdmin();
      }
    }
  }, [adminToken, logoutAdmin]);

  const refreshSubAdmin = useCallback(async () => {
    if (!subAdminToken) return;
    try {
      const res = await authService.verifySession('subadmin');
      if (res.data?.success && res.data?.data) {
        const role = (res.data.data.role || '').toLowerCase();
        if (role === 'subadmin' && res.data.data.isActive !== false) {
          setSubAdminUser(res.data.data);
          localStorage.setItem(AUTH_KEYS.SUBADMIN_USER, JSON.stringify(res.data.data));
        } else {
          logoutSubAdmin();
        }
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logoutSubAdmin();
      }
    }
  }, [subAdminToken, logoutSubAdmin]);

  const refreshUser = useCallback(async () => {
    if (isCurrentTabSubAdmin()) {
      await refreshSubAdmin();
      return;
    }

    if (isCurrentTabAdmin()) {
      await refreshAdmin();
      return;
    }

    if (normalToken) {
      try {
        const res = await authService.verifySession('user');
        if (res.data?.success && res.data?.data) {
          setNormalUser(res.data.data);
          writeUserStorage(res.data.data);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logoutUser();
        }
      }
    }
  }, [normalToken, refreshAdmin, refreshSubAdmin, logoutUser]);

  const logout = useCallback(() => {
    if (isCurrentTabSubAdmin()) {
      logoutSubAdmin();
    } else if (isCurrentTabAdmin()) {
      logoutAdmin();
    } else {
      logoutUser();
    }
  }, [logoutAdmin, logoutSubAdmin, logoutUser]);

  const logoutAll = useCallback(() => {
    logoutAdmin();
    logoutSubAdmin();
    logoutUser();
  }, [logoutAdmin, logoutSubAdmin, logoutUser]);

  const isAdminAuthenticated = Boolean(
    adminUser &&
    adminToken &&
    (adminUser.role || '').toLowerCase() === 'admin'
  );

  const isSubAdminAuthenticated = Boolean(
    subAdminUser &&
    subAdminToken &&
    (subAdminUser.role || '').toLowerCase() === 'subadmin' &&
    subAdminUser.isActive !== false
  );

  const isUserAuthenticated = Boolean(normalUser && normalToken);

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        token: activeToken,
        adminUser,
        adminToken,
        subAdminUser,
        subAdminToken,
        normalUser,
        normalToken,
        loading,
        signup,
        login,
        loginAdmin,
        loginSubAdmin,
        updateProfile,
        changePassword,
        refreshUser,
        refreshAdmin,
        refreshSubAdmin,
        logout,
        logoutAdmin,
        logoutSubAdmin,
        logoutUser,
        logoutAll,
        isAdminAuthenticated,
        isSubAdminAuthenticated,
        isSubAdmin: isSubAdminAuthenticated,
        isUserAuthenticated,
        isAuthenticated: isSubAdminTab
          ? isSubAdminAuthenticated
          : isAdminTab
          ? isAdminAuthenticated
          : isUserAuthenticated,
        isAdmin: isAdminAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
