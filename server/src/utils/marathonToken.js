import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const MARATHON_AUTH_COOKIE_NAME = 'chyk_marathon_session';
export const MARATHON_TOKEN_SCOPE = 'marathon';
export const MARATHON_TOKEN_AUDIENCE = 'marathon_portal';
export const MARATHON_TOKEN_ISSUER = 'chyk_marathon_auth';

let ephemeralDevSecret = null;

/**
 * Resolves the dedicated signing secret for Mini-Marathon authentication tokens.
 * Uses `MARATHON_JWT_SECRET` if configured; otherwise derives an isolated HMAC key
 * distinct from Chinmaya Mission's `JWT_SECRET` so tokens are never interchangeable.
 */
export const getMarathonJwtSecret = () => {
  const explicitSecret = (process.env.MARATHON_JWT_SECRET || '').trim();
  if (explicitSecret) {
    return explicitSecret;
  }

  const baseSecret = (process.env.JWT_SECRET || '').trim();
  if (baseSecret) {
    return crypto
      .createHmac('sha256', baseSecret)
      .update('chyk_mini_marathon_2026_isolated_auth_secret_v1')
      .digest('hex');
  }

  if (!ephemeralDevSecret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('[MarathonAuth] MARATHON_JWT_SECRET / JWT_SECRET missing; using ephemeral key.');
    }
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralDevSecret;
};

export const signMarathonToken = (user) => {
  const payload = {
    id: user._id.toString(),
    tv: typeof user.token_version === 'number' ? user.token_version : 0,
    scope: MARATHON_TOKEN_SCOPE,
    site: 'mini_marathon_2026',
    aud: MARATHON_TOKEN_AUDIENCE,
    iss: MARATHON_TOKEN_ISSUER,
  };

  return jwt.sign(payload, getMarathonJwtSecret(), {
    expiresIn: process.env.MARATHON_JWT_EXPIRES_IN || '30d',
  });
};

export const verifyMarathonToken = (token) => {
  const decoded = jwt.verify(token, getMarathonJwtSecret(), {
    audience: MARATHON_TOKEN_AUDIENCE,
    issuer: MARATHON_TOKEN_ISSUER,
  });

  if (
    !decoded ||
    decoded.scope !== MARATHON_TOKEN_SCOPE ||
    decoded.aud !== MARATHON_TOKEN_AUDIENCE ||
    decoded.site !== 'mini_marathon_2026'
  ) {
    throw new Error('INVALID_MARATHON_TOKEN_SCOPE');
  }

  return decoded;
};

export const isMarathonScopedPayload = (decoded) => {
  if (!decoded || typeof decoded !== 'object') return false;
  return (
    decoded.scope === MARATHON_TOKEN_SCOPE ||
    decoded.aud === MARATHON_TOKEN_AUDIENCE ||
    decoded.iss === MARATHON_TOKEN_ISSUER ||
    decoded.site === 'mini_marathon_2026'
  );
};

export const getMarathonCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
};

export const setMarathonSessionCookie = (res, token) => {
  res.cookie(MARATHON_AUTH_COOKIE_NAME, token, getMarathonCookieOptions());
};

export const clearMarathonSessionCookie = (res) => {
  const { maxAge: _maxAge, ...clearOpts } = getMarathonCookieOptions();
  res.clearCookie(MARATHON_AUTH_COOKIE_NAME, clearOpts);
};

export const extractCookieValue = (cookieHeader, name) => {
  if (!cookieHeader || typeof cookieHeader !== 'string') return '';
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      const rawVal = part.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return '';
};
