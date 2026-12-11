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
    import.meta.env.DEV &&
    (!url || url === '/api' || url.includes('localhost') || url.includes('127.0.0.1'))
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
    !url ||
    url === '/api' ||
    url.includes('chinmaya-mission-adoni-1ofh') ||
    url === 'https://chinmaya-mission-adoni.onrender.com/api'
  ) {
    return 'https://chyk.onrender.com/api';
  }
  if (
    import.meta.env.PROD &&
    (url.includes('localhost') || url.includes('127.0.0.1') || url.includes('chinmaya-mission-adoni'))
  ) {
    return 'https://chyk.onrender.com/api';
  }
  url = url.replace(/\/+$/, '');
  if (!url.endsWith('/api')) {
    url = `${url}/api`;
  }
  return url;
};

const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL
);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Keep marathon session keys separate from the Chinmaya Mission portal
export const AUTH_KEYS = {
  ADMIN_TOKEN: 'marathon_admin_token',
  ADMIN_USER: 'marathon_admin_user',
  USER_TOKEN: 'chyk_marathon_portal_token',
  USER_USER: 'chyk_marathon_portal_user',
  LEGACY_TOKEN: 'chyk_marathon_portal_token',
  LEGACY_USER: 'chyk_marathon_portal_user',
};

export const getAdminToken = () => {
  try {
    return localStorage.getItem(AUTH_KEYS.ADMIN_TOKEN) || '';
  } catch {
    return '';
  }
};

export const getUserToken = () => {
  try {
    return localStorage.getItem(AUTH_KEYS.USER_TOKEN) || '';
  } catch {
    return '';
  }
};

const isAdminTarget = (config) => {
  if (config.headers?.['X-Auth-Scope'] === 'admin') return true;
  if (config.headers?.['X-Auth-Scope'] === 'user' || config.headers?.['X-Auth-Scope'] === 'marathon') return false;
  
  const url = (config.url || '').toLowerCase();
  if (
    url.startsWith('/admin') ||
    url.includes('/admin/') ||
    url.includes('/media/upload') ||
    url.includes('/media/replace') ||
    url.includes('/homepage/admin') ||
    url.includes('/footer/admin') ||
    url.includes('/activities/admin') ||
    url.includes('/contact/admin') ||
    url.includes('/faqs/admin')
  ) {
    return true;
  }

  if (typeof window !== 'undefined') {
    return window.location.pathname.startsWith('/admin');
  }

  return false;
};

api.interceptors.request.use(
  (config) => {
    const isAdmin = isAdminTarget(config);
    const token = isAdmin ? getAdminToken() : getUserToken();

    if (!isAdmin && !config.headers['X-Auth-Scope']) {
      config.headers['X-Auth-Scope'] = 'marathon';
    }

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

api.interceptors.response.use(
  (response) => {
    const method = response.config?.method?.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      try {
        localStorage.setItem('cms_last_updated', Date.now().toString());
        window.dispatchEvent(new Event('cms_updated'));
      } catch {}
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      const config = error.config || {};
      const isAdmin = isAdminTarget(config);

      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        const returnUrl = encodeURIComponent(path + window.location.search);

        if (isAdmin || path.startsWith('/admin')) {
          try {
            localStorage.removeItem(AUTH_KEYS.ADMIN_TOKEN);
            localStorage.removeItem(AUTH_KEYS.ADMIN_USER);
          } catch {}
          
          if (path.startsWith('/admin') && !path.startsWith('/admin/login')) {
            window.location.href = `/admin/login?redirect=${returnUrl}`;
          }
        } else {
          const urlLower = (config.url || '').toLowerCase();
          const isAuthAttempt =
            urlLower.includes('/marathon/auth/signin') ||
            urlLower.includes('/marathon/auth/signup') ||
            urlLower.includes('/marathon/auth/login');
          if (!isAuthAttempt) {
            try {
              localStorage.removeItem(AUTH_KEYS.USER_TOKEN);
              localStorage.removeItem(AUTH_KEYS.USER_USER);
              window.dispatchEvent(new Event('marathon_auth_session_cleared'));
            } catch {}

            const isUserAuthRoute = path.startsWith('/profile') || path.startsWith('/my-activity') || path.startsWith('/my-registrations');
            if (isUserAuthRoute) {
              window.location.href = `/login?redirect=${returnUrl}`;
            }
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  signup: (data) =>
    api.post('/marathon/auth/signup', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  login: (data) =>
    api.post('/marathon/auth/signin', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  logout: () =>
    api.post('/marathon/auth/logout', {}, { headers: { 'X-Auth-Scope': 'marathon' } }),
  loginAdmin: (data) =>
    api.post('/auth/admin/login', data, { headers: { 'X-Auth-Scope': 'admin' } }),
  verifySession: (scope = 'user') => {
    if (scope === 'admin') {
      return api.get('/auth/verify', { headers: { 'X-Auth-Scope': 'admin' } });
    }
    return api.get('/marathon/auth/me', { headers: { 'X-Auth-Scope': 'marathon' } });
  },
  getMe: () => api.get('/marathon/auth/me', { headers: { 'X-Auth-Scope': 'marathon' } }),
  getProfile: () => api.get('/marathon/auth/me', { headers: { 'X-Auth-Scope': 'marathon' } }),
  updateProfile: (data) =>
    api.put('/marathon/auth/profile', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  changePassword: (data) =>
    api.put('/marathon/auth/change-password', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
};

export const userService = {
  getActivities: () =>
    api.get('/marathon/users/activities', { headers: { 'X-Auth-Scope': 'marathon' } }),
  getRegistrations: () =>
    api.get('/marathon/users/registrations', { headers: { 'X-Auth-Scope': 'marathon' } }),
  getServices: () => Promise.resolve({ data: { success: true, data: [] } }),
  getConnections: () =>
    api.get('/marathon/users/connections', { headers: { 'X-Auth-Scope': 'marathon' } }),
};

export const communityService = {
  getServices: (params) => api.get('/community-services', { params }),
  getServiceById: (id) => api.get(`/community-services/${id}`),
  createService: (data) => api.post('/community-services', data),
  updateService: (id, data) => api.put(`/community-services/${id}`, data),
  deleteService: (id) => api.delete(`/community-services/${id}`),
};

export const eventService = {
  getConfig: () => api.get('/events/config'),
  updateConfig: (data) => api.put('/events/config', data),
};

export const bannerService = {
  getBanners: () => api.get('/banners'),
  getAllAdmin: () => api.get('/banners/admin/all'),
  uploadBanner: (formData) =>
    api.post('/banners/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  toggleStatus: (id) => api.patch(`/banners/${id}/toggle`),
  deleteBanner: (id) => api.delete(`/banners/${id}`),
};

export const registrationService = {
  getInstitutions: () => api.get('/marathon/registrations/institutions'),
  submitForm: (data) =>
    api.post('/marathon/registrations/individual', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  submitIndividual: (data) =>
    api.post('/marathon/registrations/individual', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  submitGroup: (data) =>
    api.post('/marathon/registrations/group', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  submitSchoolCollege: (data) =>
    api.post('/marathon/registrations/school-college', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  submitBulk: (data) =>
    api.post(
      '/marathon/registrations/school-college',
      data,
      data instanceof FormData
        ? { headers: { 'Content-Type': 'multipart/form-data', 'X-Auth-Scope': 'marathon' } }
        : { headers: { 'X-Auth-Scope': 'marathon' } }
    ),
  parseFile: (fileFormData) =>
    api.post('/marathon/registrations/parse-file', fileFormData, {
      headers: { 'Content-Type': 'multipart/form-data', 'X-Auth-Scope': 'marathon' },
    }),
  getUserRegistrations: () =>
    api.get('/marathon/registrations/my-registrations', { headers: { 'X-Auth-Scope': 'marathon' } }),
  getDetails: (id) =>
    api.get(`/marathon/registrations/${id}`, { headers: { 'X-Auth-Scope': 'marathon' } }),
  verifyPass: (passId) => api.get(`/marathon/registrations/verify-pass/${passId}`),
  getSummary: (year) => api.get('/registrations/summary', { params: { year } }),
  getCounts: () => api.get('/registrations/counts'),
  getAll: (params) => api.get('/registrations', { params }),
  update: (id, data) => api.put(`/registrations/${id}`, data),
  delete: (id) => api.delete(`/registrations/${id}`),
};

export const activityService = {
  getActivities: () => api.get('/activities'),
  getAllAdmin: () => api.get('/activities/admin/all'),
  createActivity: (formData) =>
    api.post('/activities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  toggleStatus: (id) => api.patch(`/activities/${id}/toggle`),
  deleteActivity: (id) => api.delete(`/activities/${id}`),
};

export const faqService = {
  getFAQs: () => api.get('/faqs'),
  getAllAdmin: () => api.get('/faqs/admin/all'),
  createFAQ: (data) => api.post('/faqs', data),
  updateFAQ: (id, data) => api.put(`/faqs/${id}`, data),
  deleteFAQ: (id) => api.delete(`/faqs/${id}`),
};

export const adminService = {
  getStats: () => api.get('/admin/dashboard-stats'),
  getRegistrations: (params) => api.get('/admin/registrations', { params }),
  getRegistrationById: (id) => api.get(`/admin/registrations/${id}`),
  updateRegistration: (id, data) => api.put(`/admin/registrations/${id}`, data),
  deleteRegistration: (id) => api.delete(`/admin/registrations/${id}`),
  getBatches: (params) => api.get('/admin/batches', { params }),
  getBatchStudents: (batchId) => api.get(`/admin/batches/${batchId}/students`),
  downloadBatchSpreadsheet: (batchId) =>
    api.get(`/admin/batches/${batchId}/download`, { responseType: 'blob' }),
  deleteBatch: (batchId) => api.delete(`/admin/batches/${batchId}`),
  retrySheetsSync: (id) => api.post(`/admin/registrations/${id}/sync-sheets`),
  getRegistrationSummary: (year) =>
    api.get('/admin/registrations/summary', { params: { year } }),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getProfile: () => api.get('/admin/profile', { headers: { 'X-Auth-Scope': 'admin' } }),
  updateProfile: (data) => api.put('/admin/profile', data, { headers: { 'X-Auth-Scope': 'admin' } }),
  changePassword: (data) => api.put('/auth/change-password', data, { headers: { 'X-Auth-Scope': 'admin' } }),
};

export const contactService = {
  submitMessage: (data) =>
    api.post('/marathon/contact', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  getMyMessages: () =>
    api.get('/marathon/contact/my-messages', { headers: { 'X-Auth-Scope': 'marathon' } }),
  getMessagesAdmin: () => api.get('/contact/admin/all'),
  updateStatus: (id, status) => api.patch(`/contact/admin/${id}/status`, { status }),
  deleteMessage: (id) => api.delete(`/contact/admin/${id}`),
};

export const contentService = {
  getContent: (sectionKey) => api.get(`/content/${sectionKey}`),
  updateContent: (sectionKey, content) => api.put(`/content/${sectionKey}`, { content }),
};

export const homepageService = {
  getPublicHomepage: () => api.get('/homepage'),
  getAdminHomepage: () => api.get('/homepage/admin'),
  updateHomepage: (data) => api.put('/homepage/admin', data),
  addSection: (sectionData) => api.post('/homepage/admin/sections', sectionData),
  updateSection: (sectionId, sectionData) => api.put(`/homepage/admin/sections/${sectionId}`, sectionData),
  deleteSection: (sectionId) => api.delete(`/homepage/admin/sections/${sectionId}`),
  reorderSections: (orders) => api.put('/homepage/admin/reorder', { orders }),
  toggleStatus: (isEnabled) => api.put('/homepage/admin/status', { isEnabled }),
  updateTheme: (themeData) => api.put('/homepage/admin/theme', themeData),
};

export const footerService = {
  getPublicFooter: (website = 'marathon') => api.get('/footer', { params: { website, _t: Date.now() } }),
  getAdminFooter: (website = 'marathon') => api.get('/footer/admin', { params: { website, _t: Date.now() } }),
  createFooter: (data, website = 'marathon') => api.post('/footer/admin', { ...data, website: website || data?.website || 'marathon' }),
  updateFooter: (data, website = 'marathon') => api.put('/footer/admin', { ...data, website: website || data?.website || 'marathon' }),
  deleteFooter: (id, website = 'marathon') => api.delete(`/footer/admin/${id || 'default'}`, { params: { website } }),
};

export const mediaService = {
  getMedia: (params) => api.get('/media', { params }),
  getMediaById: (id) => api.get(`/media/${id}`),
  getCategories: () => api.get('/media/categories'),
  uploadMedia: (formData) =>
    api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateMedia: (id, data) => {
    if (data instanceof FormData) {
      return api.put(`/media/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.put(`/media/${id}`, data);
  },
  replaceMediaFile: (id, formData) =>
    api.put(`/media/${id}/replace`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteMedia: (id, force = false) => api.delete(`/media/${id}`, { params: { force } }),
};

export const thoughtService = {
  createThought: (data) =>
    api.post('/marathon/thoughts', data, { headers: { 'X-Auth-Scope': 'marathon' } }),
  getApprovedThoughts: (params) => api.get('/thoughts', { params, timeout: 60000 }),
  getApprovedThoughtById: (id) => api.get(`/thoughts/${id}`, { timeout: 60000 }),
};

export const webContentService = {
  getPublicPage: (website, pageSlug) => api.get(`/content/website/${website}/page/${pageSlug}`),
};

export const sevaBookingService = {
  submitBooking: (data) => api.post('/seva-bookings', data),
  getMyBookings: () => api.get('/seva-bookings/my-bookings'),
  verifyBooking: (refId) => api.get(`/seva-bookings/verify/${refId}`),
};

export const videoService = {
  getVideos: () => api.get('/videos'),
};

export const marathonSiteSettingsService = {
  getStatus: () => api.get('/marathon-site-settings', { params: { _t: Date.now() } }),
  updateStatus: (isLive) => api.put('/marathon-site-settings', { isLive }),
  toggleStatus: () => api.post('/marathon-site-settings/toggle'),
};

export const legalService = {
  getLegalDoc: (website, type) => api.get(`/legal/${website}/${type}`),
};

export default api;
