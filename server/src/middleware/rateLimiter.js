// In-memory per-IP rate limiter
const ipRequestMap = new Map();

// Cleanup expired IP entries every 10 minutes to prevent memory leak
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of ipRequestMap.entries()) {
    if (now > data.resetTime) {
      ipRequestMap.delete(ip);
    }
  }
}, 10 * 60 * 1000);
cleanupTimer.unref?.();

/**
 * Custom Rate Limiter Middleware
 * @param {Object} options - { windowMs, maxRequests, message }
 */
export const createRateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000;
  const maxRequests = options.maxRequests || 100;
  const message = options.message || 'Too many requests from this IP, please try again later.';
  return (req, res, next) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : (req.ip || req.socket?.remoteAddress || 'unknown');

    const isLocalhost =
      ip === '127.0.0.1' ||
      ip === '::1' ||
      ip === '::ffff:127.0.0.1' ||
      ip === 'localhost' ||
      process.env.NODE_ENV === 'test';

    // Allow unlimited testing from localhost/test environment
    if (isLocalhost) {
      return next();
    }

    const now = Date.now();

    let record = ipRequestMap.get(ip);
    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs,
      };
      ipRequestMap.set(ip, record);
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message,
        errorCode: 'RATE_LIMIT_EXCEEDED',
        retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000),
      });
    }

    next();
  };
};

export const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 50,
  message: 'Too many login attempts. Please try again after 15 minutes.',
});

export const registrationLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 15,
  message: 'Registration rate limit reached. Please wait a few minutes before submitting again.',
});

export const formSubmissionLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Form submission limit reached. Please wait a few minutes before submitting again.',
});

export const apiGeneralLimiter = createRateLimiter({
  windowMs: 1 * 60 * 1000,
  maxRequests: 300,
  message: 'Too many requests. Please slow down.',
});
