import axios from 'axios';

const normalizeApiBaseUrl = (rawUrl) => {
  let url = (rawUrl || '').trim();

  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://localhost:5000/api';
  }

  if (
    typeof window !== 'undefined' &&
    (window.location.hostname.includes('vercel.app') || window.location.hostname.includes('netlify.app'))
  ) {
    if (!url || url === '/api' || url.includes('localhost') || url.includes('127.0.0.1') || url.includes('chinmaya-mission-adoni')) {
      return 'https://chyk.onrender.com/api';
    }
  }

  if (
    import.meta.env.PROD &&
    (!url ||
      url === '/api' ||
      url.includes('localhost') ||
      url.includes('127.0.0.1') ||
      url.includes('chinmaya-mission-adoni'))
  ) {
    return 'https://chyk.onrender.com/api';
  }

  if (!url) return 'https://chyk.onrender.com/api';
  url = url.replace(/\/+$/, '');
  if (!url.endsWith('/api')) {
    url = `${url}/api`;
  }
  return url;
};

const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL
);

export const ADMIN_AUTH_KEYS = {
  TOKEN: 'cma_admin_auth_token',
  USER: 'cma_admin_auth_user',
  SUBADMIN_TOKEN: 'cma_subadmin_auth_token',
  SUBADMIN_USER: 'cma_subadmin_auth_user',
};

export const getStoredAdminToken = () => {
  try {
    return localStorage.getItem(ADMIN_AUTH_KEYS.TOKEN) || '';
  } catch {
    return '';
  }
};

export const getStoredSubAdminToken = () => {
  try {
    return localStorage.getItem(ADMIN_AUTH_KEYS.SUBADMIN_TOKEN) || '';
  } catch {
    return '';
  }
};

export const getStoredAdminUser = () => {
  try {
    const saved = localStorage.getItem(ADMIN_AUTH_KEYS.USER);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return (parsed?.role || '').toLowerCase() === 'admin' ? parsed : null;
  } catch {
    return null;
  }
};

export const getStoredSubAdminUser = () => {
  try {
    const saved = localStorage.getItem(ADMIN_AUTH_KEYS.SUBADMIN_USER);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return (parsed?.role || '').toLowerCase() === 'subadmin' ? parsed : null;
  } catch {
    return null;
  }
};

export const setStoredAdminSession = (token, user) => {
  try {
    if (token) localStorage.setItem(ADMIN_AUTH_KEYS.TOKEN, token);
    if (user) localStorage.setItem(ADMIN_AUTH_KEYS.USER, JSON.stringify(user));
  } catch {}
};

export const setStoredSubAdminSession = (token, user) => {
  try {
    if (token) localStorage.setItem(ADMIN_AUTH_KEYS.SUBADMIN_TOKEN, token);
    if (user) localStorage.setItem(ADMIN_AUTH_KEYS.SUBADMIN_USER, JSON.stringify(user));
  } catch {}
};

export const clearStoredAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEYS.TOKEN);
    localStorage.removeItem(ADMIN_AUTH_KEYS.USER);
  } catch {}
};

export const clearStoredSubAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEYS.SUBADMIN_TOKEN);
    localStorage.removeItem(ADMIN_AUTH_KEYS.SUBADMIN_USER);
  } catch {}
};

const resolveAdminRequestScope = (config) => {
  const explicitScope = config.headers?.['X-Auth-Scope'];
  if (explicitScope === 'superadmin') return 'admin';
  if (explicitScope === 'subadmin') return 'subadmin';
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
  if (currentPath.startsWith('/subadmin')) return 'subadmin';
  if (explicitScope === 'admin') return 'admin';
  return getStoredAdminToken() ? 'admin' : getStoredSubAdminToken() ? 'subadmin' : 'admin';
};

const adminApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

adminApi.interceptors.request.use(
  (config) => {
    const scope = resolveAdminRequestScope(config);
    const token = scope === 'subadmin' ? getStoredSubAdminToken() : getStoredAdminToken();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        const isLoginPage =
          path === '/login' ||
          path === '/admin/login' ||
          path === '/subadmin/login' ||
          path.endsWith('/login');
        const scope = resolveAdminRequestScope(error.config || {});
        if (!isLoginPage) {
          if (scope === 'subadmin' || path.startsWith('/subadmin')) {
            clearStoredSubAdminSession();
            window.location.href = '/subadmin/login?error=session_expired';
          } else {
            clearStoredAdminSession();
            window.location.href = '/login?error=session_expired';
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export const adminAuthService = {
  loginAdmin: (credentials) =>
    adminApi.post('/auth/admin/login', credentials, { headers: { 'X-Auth-Scope': 'superadmin' } }),

  loginSubAdmin: (credentials) =>
    adminApi.post('/auth/subadmin/login', credentials, { headers: { 'X-Auth-Scope': 'subadmin' } }),

  verifySession: (scope = 'admin') =>
    adminApi.get('/auth/verify', { headers: { 'X-Auth-Scope': scope === 'admin' ? 'superadmin' : scope } }),

  verifySubAdmin: () =>
    adminApi.get('/auth/subadmin/me', { headers: { 'X-Auth-Scope': 'subadmin' } }),

  getProfile: () =>
    adminApi.get('/admin/profile', { headers: { 'X-Auth-Scope': 'superadmin' } }),

  updateProfile: (profileData) =>
    adminApi.put('/admin/profile', profileData, { headers: { 'X-Auth-Scope': 'superadmin' } }),

  changePassword: (passwordData) =>
    adminApi.post('/auth/admin/change-password', passwordData, { headers: { 'X-Auth-Scope': 'superadmin' } }),
};

export const adminSubAdminService = {
  getAll: () => adminApi.get('/admin/subadmins', { headers: { 'X-Auth-Scope': 'superadmin' } }),
  create: (data) => adminApi.post('/admin/subadmins', data, { headers: { 'X-Auth-Scope': 'superadmin' } }),
  update: (id, data) => adminApi.put(`/admin/subadmins/${id}`, data, { headers: { 'X-Auth-Scope': 'superadmin' } }),
  toggle: (id) => adminApi.patch(`/admin/subadmins/${id}/toggle`, {}, { headers: { 'X-Auth-Scope': 'superadmin' } }),
  remove: (id) => adminApi.delete(`/admin/subadmins/${id}`, { headers: { 'X-Auth-Scope': 'superadmin' } }),
};

export const adminSevaBookingService = {
  getAllAdmin: (params) => adminApi.get('/seva-bookings/admin/all', { params }),
  updateStatus: (id, status) => adminApi.patch(`/seva-bookings/admin/${id}/status`, { status }),
  deleteBooking: (id) => adminApi.delete(`/seva-bookings/admin/${id}`),
};

export const adminStatsService = {
  getStats: () => adminApi.get('/admin/dashboard-stats', { params: { _t: Date.now() } }),
};

export const adminUserService = {
  getUsers: (params) => adminApi.get('/admin/users', { params }),
  getUserById: (id) => adminApi.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => adminApi.patch(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => adminApi.delete(`/admin/users/${id}`),
  bulkDeleteUsers: (userIds) => adminApi.post('/admin/users/bulk-delete', { userIds }),
};

export const adminRegistrationService = {
  getRegistrations: (params) => adminApi.get('/admin/registrations', { params }),
  getRegistrationById: (id) => adminApi.get(`/admin/registrations/${id}`),
  updateRegistration: (id, data) => adminApi.put(`/admin/registrations/${id}`, data),
  deleteRegistration: (id) => adminApi.delete(`/admin/registrations/${id}`),
  bulkDeleteRegistrations: (registrationIds) => adminApi.post('/admin/registrations/bulk-delete', { registrationIds }),
  getSummary: (year) => adminApi.get('/admin/registrations/summary', { params: { year } }),
  getInstitutions: () => adminApi.get('/registrations/institutions'),
  getBatches: (params) => adminApi.get('/admin/batches', { params }),
  getBatchStudents: (batchId) => adminApi.get(`/admin/batches/${batchId}/students`),
  downloadBatchSpreadsheet: (batchId) =>
    adminApi.get(`/admin/batches/${batchId}/download`, { responseType: 'blob' }),
  deleteBatch: (batchId) => adminApi.delete(`/admin/batches/${batchId}`),
  retrySheetsSync: (id) => adminApi.post(`/admin/registrations/${id}/sync-sheets`),
};

export const adminEventService = {
  getConfig: () => adminApi.get('/events/config'),
  updateConfig: (data) => adminApi.put('/events/config', data),
};

export const adminBannerService = {
  getAllAdmin: () => adminApi.get('/banners/admin/all'),
  uploadBanner: (formData) =>
    adminApi.post('/banners/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  toggleStatus: (id) => adminApi.patch(`/banners/${id}/toggle`),
  deleteBanner: (id) => adminApi.delete(`/banners/${id}`),
};

export const adminActivityService = {
  getAllAdmin: () => adminApi.get('/activities/admin/all'),
  createActivity: (formData) =>
    adminApi.post('/activities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  toggleStatus: (id) => adminApi.patch(`/activities/${id}/toggle`),
  deleteActivity: (id) => adminApi.delete(`/activities/${id}`),
};

export const adminContentService = {
  getContent: (sectionKey) => adminApi.get(`/content/${sectionKey}`),
  updateContent: (sectionKey, content) => adminApi.put(`/content/${sectionKey}`, { content }),
};

export const adminHomepageService = {
  getAdminHomepage: () => adminApi.get('/homepage/admin'),
  updateHomepage: (data) => adminApi.put('/homepage/admin', data),
  addSection: (sectionData) => adminApi.post('/homepage/admin/sections', sectionData),
  updateSection: (sectionId, sectionData) => adminApi.put(`/homepage/admin/sections/${sectionId}`, sectionData),
  deleteSection: (sectionId) => adminApi.delete(`/homepage/admin/sections/${sectionId}`),
  reorderSections: (orders) => adminApi.put('/homepage/admin/reorder', { orders }),
  toggleStatus: (isEnabled) => adminApi.put('/homepage/admin/status', { isEnabled }),
  updateTheme: (themeData) => adminApi.put('/homepage/admin/theme', themeData),
};

export const adminFooterService = {
  getAdminFooter: (website = 'chinmaya') => adminApi.get('/footer/admin', { params: { website, _t: Date.now() } }),
  getAllAdminFooters: () => adminApi.get('/footer/admin/all', { params: { _t: Date.now() } }),
  createFooter: (data, website = 'chinmaya') => adminApi.post('/footer/admin', { ...data, website: website || data?.website || 'chinmaya' }),
  updateFooter: (data, website = 'chinmaya') => adminApi.put('/footer/admin', { ...data, website: website || data?.website || 'chinmaya' }),
  deleteFooter: (id, website) => adminApi.delete(`/footer/admin/${id || 'default'}`, { params: website ? { website } : undefined }),
};

export const adminMediaService = {
  getMedia: (params) => adminApi.get('/media', { params }),
  getMediaById: (id) => adminApi.get(`/media/${id}`),
  getCategories: (params) => adminApi.get('/media/categories', { params }),
  uploadMedia: (formData) =>
    adminApi.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateMedia: (id, data) => {
    if (data instanceof FormData) {
      return adminApi.put(`/media/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return adminApi.put(`/media/${id}`, data);
  },
  replaceMediaFile: (id, formData) =>
    adminApi.put(`/media/${id}/replace`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteMedia: (id, force = false) => adminApi.delete(`/media/${id}`, { params: { force } }),
};

export const adminContactService = {
  getMessagesAdmin: () => adminApi.get('/contact/admin/all'),
  updateStatus: (id, status) => adminApi.patch(`/contact/admin/${id}/status`, { status }),
  deleteMessage: (id) => adminApi.delete(`/contact/admin/${id}`),
};

export const adminThoughtService = {
  getThoughts: (params) => adminApi.get('/admin/thoughts', { params }),
  getStats: () => adminApi.get('/admin/thoughts/stats'),
  createThought: (data) => adminApi.post('/admin/thoughts', data),
  updateThought: (id, data) => adminApi.put(`/admin/thoughts/${id}`, data),
  approveThought: (id) => adminApi.patch(`/admin/thoughts/${id}/approve`),
  rejectThought: (id) => adminApi.delete(`/admin/thoughts/${id}`),
};

export const adminWebContentService = {
  getWebsites: () => adminApi.get('/admin/content/websites'),
  getPages: (website) => adminApi.get('/admin/content/pages', { params: { website } }),
  getPageById: (id) => adminApi.get(`/admin/content/pages/${id}`),
  createPage: (data) => adminApi.post('/admin/content/pages', data),
  updatePage: (id, data) => adminApi.put(`/admin/content/pages/${id}`, data),
  deletePage: (id) => adminApi.delete(`/admin/content/pages/${id}`),
  uploadPageImage: (id, formData) =>
    adminApi.post(`/admin/content/pages/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getPublicPage: (website, pageSlug) =>
    adminApi.get(`/content/website/${website}/page/${pageSlug}`, {
      params: { _t: Date.now() },
    }),
};

export const adminGalleryService = {
  getAdminFolders: (params) => adminApi.get('/gallery/folders', { params }),
  getAdminFolderById: (id) => adminApi.get(`/gallery/folders/${id}`),
  createFolder: (data) => {
    if (data instanceof FormData) {
      return adminApi.post('/gallery/folders', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return adminApi.post('/gallery/folders', data);
  },
  updateFolder: (id, data) => {
    if (data instanceof FormData) {
      return adminApi.put(`/gallery/folders/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return adminApi.put(`/gallery/folders/${id}`, data);
  },
  toggleFolderStatus: (id) => adminApi.patch(`/gallery/folders/${id}/publish`),
  deleteFolder: (id) => adminApi.delete(`/gallery/folders/${id}`),

  getFolderMedia: (folderId, params) => adminApi.get(`/gallery/folders/${folderId}/media`, { params }),
  uploadFolderMedia: (folderId, data) => {
    if (data instanceof FormData) {
      return adminApi.post(`/gallery/folders/${folderId}/media`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return adminApi.post(`/gallery/folders/${folderId}/media`, data);
  },
  updateMediaItem: (id, data) => adminApi.put(`/gallery/media/${id}`, data),
  deleteMediaItem: (id) => adminApi.delete(`/gallery/media/${id}`),
  reorderFolderMedia: (folderId, orderData) => adminApi.put(`/gallery/folders/${folderId}/reorder`, orderData),
};

export const adminGeneralEnquiryService = {
  getEnquiries: (params) => adminApi.get('/general-enquiry', { params }),
  updateStatus: (id, status, notes) => adminApi.patch(`/general-enquiry/${id}/status`, { status, notes }),
  deleteEnquiry: (id) => adminApi.delete(`/general-enquiry/${id}`),
};

export const adminLegalService = {
  getAll: () => adminApi.get('/legal/all'),
  getDoc: (website, type) => adminApi.get(`/legal/${website}/${type}`),
  updateDoc: (website, type, data) => adminApi.put(`/legal/${website}/${type}`, data),
  resetDoc: (website, type) => adminApi.post(`/legal/${website}/${type}/reset`),
};

export default adminApi;
