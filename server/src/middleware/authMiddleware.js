import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import SubAdmin from '../models/SubAdmin.js';
import MarathonUser from '../models/MarathonUser.js';
import {
  MARATHON_AUTH_COOKIE_NAME,
  extractCookieValue,
  isMarathonScopedPayload,
  verifyMarathonToken,
} from '../utils/marathonToken.js';

const JWT_SECRET = process.env.JWT_SECRET || 'chyk_adoni_anti_drug_marathon_2026_jwt_secret_key_987654321';

const buildSubAdminRequestUser = (subAdmin) => ({
  _id: subAdmin._id,
  fullName: subAdmin.fullName || subAdmin.roleName || subAdmin.email.split('@')[0],
  email: subAdmin.email,
  role: 'subadmin',
  roleName: subAdmin.roleName || 'Sub-Admin',
  permissions: Array.isArray(subAdmin.permissions) ? subAdmin.permissions : [],
  isActive: subAdmin.isActive !== false,
  isSubAdmin: true,
});

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, please log in to continue',
      errorCode: 'AUTH_TOKEN_MISSING',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (isMarathonScopedPayload(decoded)) {
      return res.status(401).json({
        success: false,
        message: 'Mini-Marathon accounts cannot access Chinmaya Mission credentials.',
        errorCode: 'WRONG_AUTH_SCOPE',
      });
    }
    if (decoded?.role === 'subadmin' || decoded?.scope === 'subadmin') {
      const subAdmin = await SubAdmin.findById(decoded.id).select('-password');
      if (!subAdmin) {
        return res.status(401).json({
          success: false,
          message: 'Sub-admin session expired or account not found',
          errorCode: 'SUBADMIN_NOT_FOUND',
        });
      }
      if (!subAdmin.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your sub-admin account has been disabled by the Super Administrator.',
          errorCode: 'SUBADMIN_DISABLED',
        });
      }
      req.subAdmin = subAdmin;
      req.user = buildSubAdminRequestUser(subAdmin);
      return next();
    }
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User session expired or user not found',
        errorCode: 'USER_NOT_FOUND',
      });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, session expired or invalid token',
      errorCode: 'AUTH_INVALID_TOKEN',
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (!isMarathonScopedPayload(decoded)) {
        if (decoded?.role === 'subadmin' || decoded?.scope === 'subadmin') {
          const subAdmin = await SubAdmin.findById(decoded.id).select('-password');
          if (subAdmin && subAdmin.isActive) {
            req.subAdmin = subAdmin;
            req.user = buildSubAdminRequestUser(subAdmin);
          }
        } else {
          const user = await User.findById(decoded.id).select('-password');
          if (user) {
            req.user = user;
          }
        }
      }
    } catch {
    }
  }
  next();
};

const extractMarathonTokenFromRequest = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return { token: req.headers.authorization.split(' ')[1].trim(), fromCookie: false };
  }
  const cookieToken = extractCookieValue(req.headers.cookie, MARATHON_AUTH_COOKIE_NAME);
  if (cookieToken) {
    return { token: cookieToken, fromCookie: true };
  }
  return { token: '', fromCookie: false };
};

export const protectMarathon = async (req, res, next) => {
  const { token, fromCookie } = extractMarathonTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Please sign in to your Mini-Marathon 2027 account to continue.',
      errorCode: 'MARATHON_AUTH_REQUIRED',
    });
  }

  if (fromCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const scopeHeader = req.headers['x-auth-scope'] || req.headers['x-requested-with'];
    if (!scopeHeader) {
      return res.status(403).json({
        success: false,
        message: 'Security validation failed for session cookie request.',
        errorCode: 'CSRF_HEADER_REQUIRED',
      });
    }
  }

  try {
    const decoded = verifyMarathonToken(token);
    const marathonUser = await MarathonUser.findById(decoded.id);
    if (!marathonUser) {
      return res.status(401).json({
        success: false,
        message: 'Mini-Marathon session expired or account not found.',
        errorCode: 'MARATHON_USER_NOT_FOUND',
      });
    }

    const tokenVersion = typeof decoded.tv === 'number' ? decoded.tv : 0;
    const currentVersion = typeof marathonUser.token_version === 'number' ? marathonUser.token_version : 0;
    if (tokenVersion !== currentVersion) {
      return res.status(401).json({
        success: false,
        message: 'Session has been signed out. Please sign in again.',
        errorCode: 'MARATHON_SESSION_REVOKED',
      });
    }

    req.marathonUser = marathonUser;
    req.authScope = 'marathon';
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, Mini-Marathon session expired or invalid.',
      errorCode: 'MARATHON_INVALID_TOKEN',
    });
  }
};

export const optionalMarathonAuth = async (req, res, next) => {
  const { token, fromCookie } = extractMarathonTokenFromRequest(req);
  if (!token) {
    return next();
  }

  if (fromCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const scopeHeader = req.headers['x-auth-scope'] || req.headers['x-requested-with'];
    if (!scopeHeader) {
      return next();
    }
  }

  try {
    const decoded = verifyMarathonToken(token);
    const marathonUser = await MarathonUser.findById(decoded.id);
    if (marathonUser) {
      const tokenVersion = typeof decoded.tv === 'number' ? decoded.tv : 0;
      const currentVersion = typeof marathonUser.token_version === 'number' ? marathonUser.token_version : 0;
      if (tokenVersion === currentVersion) {
        req.marathonUser = marathonUser;
        req.authScope = 'marathon';
      }
    }
  } catch {
  }

  next();
};

