import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  adminAuthService,
  getStoredAdminToken,
  getStoredAdminUser,
  setStoredAdminSession,
  clearStoredAdminSession,
  getStoredSubAdminToken,
  getStoredSubAdminUser,
  setStoredSubAdminSession,
  clearStoredSubAdminSession,
  ADMIN_AUTH_KEYS,
} from '../services/adminApi';

const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(() => getStoredAdminUser());
  const [adminToken, setAdminToken] = useState(() => getStoredAdminToken());
  const [subAdminUser, setSubAdminUser] = useState(() => getStoredSubAdminUser());
  const [subAdminToken, setSubAdminToken] = useState(() => getStoredSubAdminToken());
  const [loading, setLoading] = useState(false);
  const [initialChecking, setInitialChecking] = useState(true);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (!e.key || e.key === ADMIN_AUTH_KEYS.TOKEN || e.key === ADMIN_AUTH_KEYS.USER) {
        setAdminUser(getStoredAdminUser());
        setAdminToken(getStoredAdminToken());
      }
      if (!e.key || e.key === ADMIN_AUTH_KEYS.SUBADMIN_TOKEN || e.key === ADMIN_AUTH_KEYS.SUBADMIN_USER) {
        setSubAdminUser(getStoredSubAdminUser());
        setSubAdminToken(getStoredSubAdminToken());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const checkServerAuth = async () => {
      const token = getStoredAdminToken();
      const sToken = getStoredSubAdminToken();

      if (token) {
        try {
          const res = await adminAuthService.getProfile();
          if (res.data?.success && res.data?.data) {
            const user = res.data.data;
            const role = (user.role || '').toLowerCase();
            if (role === 'admin') {
              setAdminUser(user);
              setStoredAdminSession(token, user);
            } else {
              clearStoredAdminSession();
              setAdminUser(null);
              setAdminToken('');
            }
          }
        } catch (err) {
          if (err.response?.status === 401 || err.response?.status === 403) {
            clearStoredAdminSession();
            setAdminUser(null);
            setAdminToken('');
          }
        }
      }

      if (sToken) {
        try {
          const res = await adminAuthService.verifySubAdmin();
          if (res.data?.success && res.data?.data) {
            const sUser = res.data.data;
            if ((sUser.role || '').toLowerCase() === 'subadmin' && sUser.isActive !== false) {
              setSubAdminUser(sUser);
              setStoredSubAdminSession(sToken, sUser);
            } else {
              clearStoredSubAdminSession();
              setSubAdminUser(null);
              setSubAdminToken('');
            }
          }
        } catch (err) {
          if (err.response?.status === 401 || err.response?.status === 403) {
            clearStoredSubAdminSession();
            setSubAdminUser(null);
            setSubAdminToken('');
          }
        }
      }

      setInitialChecking(false);
    };

    checkServerAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await adminAuthService.loginAdmin({ email, password });
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...userData } = res.data.data;
        const role = (userData.role || '').toLowerCase();

        if (role !== 'admin') {
          return {
            success: false,
            message: 'Access denied: Administrator permissions are required.',
          };
        }

        setAdminUser(userData);
        setAdminToken(jwtToken);
        setStoredAdminSession(jwtToken, userData);
        return { success: true, user: userData };
      }
      return {
        success: false,
        message: res.data?.message || 'Administrator authentication failed.',
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          'Authentication failed. Please verify administrator credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const loginSubAdmin = async (email, password) => {
    setLoading(true);
    try {
      const res = await adminAuthService.loginSubAdmin({ email, password });
      if (res.data?.success && res.data?.data) {
        const { token: jwtToken, ...userData } = res.data.data;
        if ((userData.role || '').toLowerCase() !== 'subadmin') {
          return {
            success: false,
            message: 'Access denied: Sub-admin credentials required.',
          };
        }
        setSubAdminUser(userData);
        setSubAdminToken(jwtToken);
        setStoredSubAdminSession(jwtToken, userData);
        return { success: true, user: userData };
      }
      return {
        success: false,
        message: res.data?.message || 'Sub-admin authentication failed.',
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          'Sub-admin authentication failed. Please check credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    clearStoredAdminSession();
    setAdminUser(null);
    setAdminToken('');
  }, []);

  const logoutSubAdmin = useCallback(() => {
    clearStoredSubAdminSession();
    setSubAdminUser(null);
    setSubAdminToken('');
  }, []);

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const res = await adminAuthService.updateProfile(profileData);
      if (res.data?.success && res.data?.data) {
        const updated = res.data.data;
        setAdminUser(updated);
        const token = adminToken || getStoredAdminToken();
        if (token) {
          setStoredAdminSession(token, updated);
        }
        return { success: true, user: updated, message: res.data.message };
      }
      return { success: false, message: res.data?.message || 'Profile update failed' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update admin profile',
      };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwordData) => {
    setLoading(true);
    try {
      const res = await adminAuthService.changePassword(passwordData);
      if (res.data?.success === false) {
        return {
          success: false,
          message: res.data?.message || 'Failed to change password',
        };
      }
      return {
        success: true,
        message: res.data?.message || 'Password changed successfully',
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to change password',
      };
    } finally {
      setLoading(false);
    }
  };

  const refreshAdminUser = useCallback(async () => {
    try {
      const res = await adminAuthService.getProfile();
      if (res.data?.success && res.data?.data) {
        const user = res.data.data;
        if ((user.role || '').toLowerCase() === 'admin') {
          setAdminUser(user);
          const token = adminToken || getStoredAdminToken();
          if (token) {
            setStoredAdminSession(token, user);
          }
        } else {
          logout();
        }
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
      }
    }
  }, [adminToken, logout]);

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

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        adminToken,
        subAdminUser,
        subAdminToken,
        isAuthenticated: isAdminAuthenticated,
        isAdmin: isAdminAuthenticated,
        isSubAdminAuthenticated,
        loading,
        initialChecking,
        login,
        loginSubAdmin,
        logout,
        logoutSubAdmin,
        updateProfile,
        changePassword,
        refreshAdminUser,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
export default AdminAuthContext;
