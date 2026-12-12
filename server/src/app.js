import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { isDBConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import marathonAuthRoutes from './routes/marathonAuthRoutes.js';
import marathonUserRoutes from './routes/marathonUserRoutes.js';
import marathonRegistrationRoutes from './routes/marathonRegistrationRoutes.js';
import marathonContactRoutes from './routes/marathonContactRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import faqRoutes from './routes/faqRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import homepageRoutes from './routes/homepageRoutes.js';
import footerRoutes from './routes/footerRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import userRoutes from './routes/userRoutes.js';
import communityServiceRoutes from './routes/communityServiceRoutes.js';
import thoughtRoutes from './routes/thoughtRoutes.js';
import webContentRoutes from './routes/webContentRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import sevaBookingRoutes from './routes/sevaBookingRoutes.js';
import siteSettingsRoutes from './routes/siteSettingsRoutes.js';
import marathonSiteSettingsRoutes from './routes/marathonSiteSettingsRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import generalEnquiryRoutes from './routes/generalEnquiryRoutes.js';
import legalRoutes from './routes/legalRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const candidateDistPaths = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
  path.resolve(process.cwd(), '../client/dist'),
  path.resolve(__dirname, '../public'),
  path.resolve(__dirname, '../dist'),
  path.resolve(process.cwd(), 'dist'),
];

const clientDistPath = candidateDistPaths.find(
  (p) => fs.existsSync(p) && fs.existsSync(path.join(p, 'index.html'))
);

const app = express();

// Trust reverse proxies (Vercel, Render, Hostinger Nginx / LiteSpeed)
app.set('trust proxy', 1);

// Security Headers & CORS
app.use(helmet({ crossOriginResourcePolicy: false }));

// Merge env origins with hardcoded ones (sanitizing trailing slashes)
const envOrigins = [
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
    : []),
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL.trim().replace(/\/+$/, '')] : []),
];

const allowedOriginsSet = new Set([
  'https://chyk.vercel.app',
  'https://chinmayamissionadoni.org',
  'https://www.chinmayamissionadoni.org',
  'https://marathon.chinmayamissionadoni.org',
  'https://www.marathon.chinmayamissionadoni.org',
  'https://chinmaya-mission-adoni.vercel.app',
  'https://chinmaya-mission-adoni-nine.vercel.app',
  'https://chinmaya-mission-adoni-admin.vercel.app',
  'https://marathon-chinmaya-mission-adoni.vercel.app',
  'https://marathon-chinmaya-mission-adoni.netlify.app',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:3000',
  'http://localhost:3001',
  ...envOrigins,
]);

// Regex: allow ALL Vercel & Netlify preview/production URLs (e.g. client-*.vercel.app, chyk.vercel.app)
const vercelPattern = /^https:\/\/([a-z0-9_-]+)\.vercel\.app$/i;
const netlifyPattern = /^https:\/\/([a-z0-9_-]+)\.netlify\.app$/i;

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, mobile apps, Render health checks)
    if (!origin) return callback(null, true);
    const sanitized = origin.replace(/\/+$/, '');

    if (allowedOriginsSet.has(sanitized)) return callback(null, true);
    if (sanitized.includes('chinmayamissionadoni.org')) return callback(null, true);
    if (vercelPattern.test(sanitized) || netlifyPattern.test(sanitized)) {
      return callback(null, true);
    }
    if (process.env.NODE_ENV !== 'production') return callback(null, true);
    console.warn(`[CORS Blocked]: Origin "${origin}" is not authorized.`);
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Auth-Scope',
    'x-auth-scope',
    'Accept',
    'Origin',
  ],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Production Health & Load Balancer Readiness Check
const healthHandler = (req, res) => {
  const dbStatus = isDBConnected();
  const statusCode = dbStatus ? 200 : 503;

  res.status(statusCode).json({
    status: dbStatus ? 'ok' : 'degraded',
    dbConnected: dbStatus,
    event: 'ANTI-DRUG MOVEMENT MINI-MARATHON RUN 2027',
    organizers: 'Chinmaya Mission, Adoni & Chinmaya Yuva Kendra, Adoni',
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    timestamp: new Date().toISOString(),
  });
};

app.get(['/api/health', '/health'], healthHandler);

// When running without client dist, fallback root to health check
if (!clientDistPath) {
  app.get('/', healthHandler);
}

// Mount API Routes (under /api/* and fallback for root when standalone)
const routes = [
  { path: 'auth', router: authRoutes },
  { path: 'marathon/auth', router: marathonAuthRoutes },
  { path: 'marathon/users', router: marathonUserRoutes },
  { path: 'marathon/registrations', router: marathonRegistrationRoutes },
  { path: 'marathon/thoughts', router: thoughtRoutes },
  { path: 'marathon/contact', router: marathonContactRoutes },
  { path: 'users', router: userRoutes },
  { path: 'community-services', router: communityServiceRoutes },
  { path: 'registrations', router: registrationRoutes },
  { path: 'events', router: eventRoutes },
  { path: 'banners', router: bannerRoutes },
  { path: 'activities', router: activityRoutes },
  { path: 'faqs', router: faqRoutes },
  { path: 'content', router: contentRoutes },
  { path: 'admin', router: adminRoutes },
  { path: 'contact', router: contactRoutes },
  { path: 'homepage', router: homepageRoutes },
  { path: 'footer', router: footerRoutes },
  { path: 'media', router: mediaRoutes },
  { path: 'thoughts', router: thoughtRoutes },
  { path: 'admin/content', router: webContentRoutes },
  { path: 'volunteers', router: volunteerRoutes },
  { path: 'seva-bookings', router: sevaBookingRoutes },
  { path: 'videos', router: videoRoutes },
  { path: 'gallery', router: galleryRoutes },
  { path: 'general-enquiry', router: generalEnquiryRoutes },
  { path: 'general-enquiries', router: generalEnquiryRoutes },
  { path: 'site-settings', router: siteSettingsRoutes },
  { path: 'site-status', router: siteSettingsRoutes },
  { path: 'marathon-site-settings', router: marathonSiteSettingsRoutes },
  { path: 'marathon-site-status', router: marathonSiteSettingsRoutes },
  { path: 'legal', router: legalRoutes },
];

routes.forEach(({ path: routePath, router }) => {
  app.use(`/api/${routePath}`, router);
  // Only mount at root if client dist is not being served to prevent collision with SPA
  if (!clientDistPath) {
    app.use(`/${routePath}`, router);
  }
});

// Serve client static build files
if (clientDistPath) {
  app.use(
    express.static(clientDistPath, {
      maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
      index: false,
    })
  );
}

// Global API 404 handler
app.all(['/api', '/api/*'], (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.originalUrl}`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
});

// Single Page Application (SPA) Catch-all for Client Routing
if (clientDistPath) {
  const indexHtmlPath = path.join(clientDistPath, 'index.html');
  app.get('*', (req, res, next) => {
    // If request has a file extension and wasn't matched by express.static, return 404
    const ext = path.extname(req.path);
    if (ext && ext !== '.html') {
      return res.status(404).send('Asset not found');
    }

    res.sendFile(indexHtmlPath, (err) => {
      if (err) {
        next(err);
      }
    });
  });
}

// Global 404 Route for remaining unhandled requests
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('[Global Express Error]:', err.stack || err.message);

  const isMulterError = err?.name === 'MulterError';
  const status = err.status || (isMulterError ? 400 : 500);
  const isProduction = process.env.NODE_ENV === 'production';
  res.status(status).json({
    success: false,
    message:
      isProduction && !err.isPublic && !isMulterError
        ? 'An internal server error occurred'
        : err.message || 'Internal Server Error',
    errorCode: err.errorCode || (isMulterError ? err.code || 'UPLOAD_VALIDATION_ERROR' : 'INTERNAL_SERVER_ERROR'),
  });
});

export default app;
