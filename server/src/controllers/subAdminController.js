import jwt from 'jsonwebtoken';
import SubAdmin, { SUB_ADMIN_PERMISSIONS } from '../models/SubAdmin.js';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'chyk_adoni_anti_drug_marathon_2026_jwt_secret_key_987654321';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateSubAdminToken = (id) =>
  jwt.sign({ id, role: 'subadmin', scope: 'subadmin' }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '365d',
  });

export const formatSubAdminPayload = (doc) => ({
  _id: doc._id,
  email: doc.email,
  fullName: doc.fullName || doc.roleName || doc.email.split('@')[0],
  roleName: doc.roleName || 'Sub-Admin',
  role: 'subadmin',
  permissions: Array.isArray(doc.permissions) ? doc.permissions : [],
  isActive: doc.isActive !== false,
  isSubAdmin: true,
  lastLoginAt: doc.lastLoginAt || null,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const sanitizePermissions = (permissions) => {
  if (!Array.isArray(permissions)) return [];
  const unique = new Set();
  for (const perm of permissions) {
    if (typeof perm === 'string') {
      const normalized = perm.trim().toLowerCase();
      if (SUB_ADMIN_PERMISSIONS.includes(normalized)) {
        unique.add(normalized);
      }
    }
  }
  return Array.from(unique);
};

export const loginSubAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        errorCode: 'VALIDATION_ERROR',
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const subAdmin = await SubAdmin.findOne({ email: cleanEmail });
    if (!subAdmin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid sub-admin email or password',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    const isMatch = await subAdmin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid sub-admin email or password',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    if (!subAdmin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your sub-admin account is currently disabled. Please contact the Super Administrator.',
        errorCode: 'SUBADMIN_DISABLED',
      });
    }

    subAdmin.lastLoginAt = new Date();
    await subAdmin.save();

    const token = generateSubAdminToken(subAdmin._id);

    return res.json({
      success: true,
      message: 'Sub-admin authentication successful',
      data: {
        ...formatSubAdminPayload(subAdmin),
        token,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Sub-admin login error',
      errorCode: 'SERVER_ERROR',
    });
  }
};

export const getSubAdminMe = async (req, res) => {
  try {
    if (!req.subAdmin && req.user?.role !== 'subadmin') {
      return res.status(403).json({
        success: false,
        message: 'Sub-admin credentials required',
      });
    }
    const subAdmin = await SubAdmin.findById(req.user._id).select('-password');
    if (!subAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Sub-admin account not found',
      });
    }
    return res.json({
      success: true,
      data: formatSubAdminPayload(subAdmin),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const listSubAdmins = async (req, res) => {
  try {
    const items = await SubAdmin.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return res.json({
      success: true,
      data: items.map(formatSubAdminPayload),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to load sub-admins',
    });
  }
};

export const createSubAdmin = async (req, res) => {
  try {
    const { email, password, roleName, fullName, permissions, isActive } = req.body;

    const cleanEmail = (email || '').toString().toLowerCase().trim();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
        errorCode: 'INVALID_EMAIL',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
        errorCode: 'WEAK_PASSWORD',
      });
    }

    const sanitizedPermissions = sanitizePermissions(permissions);
    if (sanitizedPermissions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one permission for this sub-admin',
        errorCode: 'PERMISSIONS_REQUIRED',
      });
    }

    const [existingSubAdmin, existingSuperAdmin] = await Promise.all([
      SubAdmin.findOne({ email: cleanEmail }),
      User.findOne({ email: cleanEmail, role: 'admin' }).select('_id').lean(),
    ]);

    if (existingSubAdmin) {
      return res.status(409).json({
        success: false,
        message: 'A sub-admin with this email address already exists',
        errorCode: 'SUBADMIN_EXISTS',
      });
    }

    if (existingSuperAdmin) {
      return res.status(409).json({
        success: false,
        message: 'Cannot use a Super Administrator email for a sub-admin account',
        errorCode: 'CONFLICTS_WITH_ADMIN',
      });
    }

    const subAdmin = await SubAdmin.create({
      email: cleanEmail,
      password,
      roleName: (roleName || '').toString().trim() || 'Sub-Admin',
      fullName: (fullName || '').toString().trim(),
      permissions: sanitizedPermissions,
      isActive: isActive === undefined ? true : Boolean(isActive),
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: `Sub-admin "${cleanEmail}" created successfully`,
      data: formatSubAdminPayload(subAdmin),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to create sub-admin',
    });
  }
};

export const updateSubAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, roleName, fullName, permissions, isActive } = req.body;

    const subAdmin = await SubAdmin.findById(id);
    if (!subAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Sub-admin account not found',
      });
    }

    if (email !== undefined) {
      const cleanEmail = email.toString().toLowerCase().trim();
      if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address',
        });
      }
      const [duplicate, superAdminConflict] = await Promise.all([
        SubAdmin.findOne({ email: cleanEmail, _id: { $ne: subAdmin._id } }),
        User.findOne({ email: cleanEmail, role: 'admin' }).select('_id').lean(),
      ]);
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Another sub-admin already uses this email address',
        });
      }
      if (superAdminConflict) {
        return res.status(409).json({
          success: false,
          message: 'Cannot use a Super Administrator email for a sub-admin account',
        });
      }
      subAdmin.email = cleanEmail;
    }

    if (password !== undefined && password !== null && password.toString().trim() !== '') {
      if (password.toString().length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long',
        });
      }
      subAdmin.password = password.toString();
    }

    if (permissions !== undefined) {
      const sanitizedPermissions = sanitizePermissions(permissions);
      if (sanitizedPermissions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please select at least one permission for this sub-admin',
        });
      }
      subAdmin.permissions = sanitizedPermissions;
    }

    if (roleName !== undefined) {
      subAdmin.roleName = roleName.toString().trim() || 'Sub-Admin';
    }

    if (fullName !== undefined) {
      subAdmin.fullName = fullName.toString().trim();
    }

    if (isActive !== undefined) {
      subAdmin.isActive = Boolean(isActive);
    }

    await subAdmin.save();

    return res.json({
      success: true,
      message: `Updated permissions & details for "${subAdmin.email}"`,
      data: formatSubAdminPayload(subAdmin),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to update sub-admin',
    });
  }
};

export const toggleSubAdminStatus = async (req, res) => {
  try {
    const subAdmin = await SubAdmin.findById(req.params.id);
    if (!subAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Sub-admin account not found',
      });
    }
    subAdmin.isActive = !subAdmin.isActive;
    await subAdmin.save();

    return res.json({
      success: true,
      message: `Sub-admin "${subAdmin.email}" is now ${subAdmin.isActive ? 'active' : 'disabled'}`,
      data: formatSubAdminPayload(subAdmin),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to toggle sub-admin status',
    });
  }
};

export const deleteSubAdmin = async (req, res) => {
  try {
    const subAdmin = await SubAdmin.findByIdAndDelete(req.params.id);
    if (!subAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Sub-admin account not found',
      });
    }
    return res.json({
      success: true,
      message: `Deleted sub-admin "${subAdmin.email}" permanently`,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to delete sub-admin',
    });
  }
};
