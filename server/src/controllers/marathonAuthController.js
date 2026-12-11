import MarathonUser from '../models/MarathonUser.js';
import {
  sanitizePlainString,
  normalizeEmail,
  isValidEmail,
  normalizePhone,
  isValidIndianPhone,
  validatePasswordStrength,
} from '../utils/validationUtils.js';
import {
  signMarathonToken,
  setMarathonSessionCookie,
  clearMarathonSessionCookie,
} from '../utils/marathonToken.js';

const parseOptionalDobAndAge = (rawDob, rawAge) => {
  let dob = null;
  let dateOfBirth = null;
  let age = null;

  if (rawDob && typeof rawDob === 'string') {
    const parsed = new Date(rawDob);
    if (!isNaN(parsed.getTime()) && parsed <= new Date()) {
      dob = parsed;
      dateOfBirth = parsed;
      const today = new Date();
      let calculated = today.getFullYear() - parsed.getFullYear();
      const m = today.getMonth() - parsed.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < parsed.getDate())) {
        calculated--;
      }
      if (calculated >= 0 && calculated <= 120) {
        age = calculated;
      }
    }
  } else if (rawAge !== undefined && rawAge !== null && rawAge !== '') {
    const numAge = parseInt(rawAge, 10);
    if (!isNaN(numAge) && numAge >= 5 && numAge <= 120) {
      age = numAge;
    }
  }

  return { dob, dateOfBirth, age };
};

/**
 * @desc   Register a new Mini-Marathon 2027 account in `marathon_signups.users`
 * @route  POST /api/marathon/auth/signup
 * @access Public
 */
export const signupMarathonUser = async (req, res) => {
  try {
    const {
      fullName,
      full_name,
      email,
      phone,
      password,
      confirmPassword,
      dob,
      dateOfBirth,
      age,
      profession,
    } = req.body || {};

    const cleanName = sanitizePlainString(fullName ?? full_name);
    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full Name is required and must be at least 2 characters.',
        errorCode: 'INVALID_FULL_NAME',
      });
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
        errorCode: 'INVALID_EMAIL',
      });
    }

    const cleanPhone = normalizePhone(phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.',
        errorCode: 'INVALID_PHONE',
      });
    }

    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        message: passwordCheck.message,
        errorCode: 'WEAK_PASSWORD',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and Confirm Password do not match.',
        errorCode: 'PASSWORD_MISMATCH',
      });
    }

    // Check only the Marathon users collection; primary Mission accounts are separate
    const existingByEmail = await MarathonUser.findOne({ email: normalizedEmail }).lean();
    if (existingByEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in instead.',
        errorCode: 'EMAIL_ALREADY_REGISTERED',
      });
    }

    const existingByPhone = await MarathonUser.findOne({ phone: cleanPhone }).lean();
    if (existingByPhone) {
      return res.status(409).json({
        success: false,
        message: 'An account with this mobile number already exists. Please sign in instead.',
        errorCode: 'PHONE_ALREADY_REGISTERED',
      });
    }

    const dobInfo = parseOptionalDobAndAge(dob || dateOfBirth, age);
    const cleanProfession = sanitizePlainString(profession);

    const marathonUser = new MarathonUser({
      full_name: cleanName,
      email: normalizedEmail,
      phone: cleanPhone,
      password_hash: password,
      dob: dobInfo.dob,
      dateOfBirth: dobInfo.dateOfBirth,
      age: dobInfo.age,
      profession: cleanProfession,
      last_login_at: new Date(),
    });

    await marathonUser.save();

    const token = signMarathonToken(marathonUser);
    setMarathonSessionCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Mini-Marathon account created successfully!',
      token,
      data: marathonUser.toSafeObject(),
    });
  } catch (err) {
    if (err?.code === 11000) {
      const isPhoneDup = Boolean(err?.keyPattern?.phone);
      return res.status(409).json({
        success: false,
        message: isPhoneDup
          ? 'An account with this mobile number already exists. Please sign in instead.'
          : 'An account with this email address already exists. Please sign in instead.',
        errorCode: isPhoneDup ? 'PHONE_ALREADY_REGISTERED' : 'EMAIL_ALREADY_REGISTERED',
      });
    }
    if (err?.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors || {})[0]?.message || 'Validation failed.';
      return res.status(400).json({
        success: false,
        message: firstMsg,
        errorCode: 'VALIDATION_ERROR',
      });
    }
    console.error('[Marathon Signup Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to create Mini-Marathon account right now. Please try again later.',
      errorCode: 'MARATHON_SIGNUP_FAILED',
    });
  }
};

/**
 * @desc   Sign in an existing Mini-Marathon user using Mobile Number & Password ONLY against `marathon_signups.users`
 * @route  POST /api/marathon/auth/signin
 * @access Public
 */
export const signinMarathonUser = async (req, res) => {
  try {
    const { phone, password } = req.body || {};

    if (typeof phone !== 'string' && typeof phone !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.',
        errorCode: 'INVALID_PHONE',
      });
    }

    const cleanPhone = normalizePhone(phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.',
        errorCode: 'INVALID_PHONE',
      });
    }

    if (typeof password !== 'string' || !password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required.',
        errorCode: 'PASSWORD_REQUIRED',
      });
    }

    // Authenticate only against marathon_signups.users, not the primary Chinmaya Mission DB
    const user = await MarathonUser.findOne({ phone: cleanPhone }).select('+password_hash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password.',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password.',
        errorCode: 'INVALID_CREDENTIALS',
      });
    }

    await MarathonUser.updateOne(
      { _id: user._id },
      { $set: { last_login_at: new Date() } }
    );

    const token = signMarathonToken(user);
    setMarathonSessionCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Signed in to Mini-Marathon 2027 successfully!',
      token,
      data: user.toSafeObject(),
    });
  } catch (err) {
    console.error('[Marathon Signin Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Sign in failed. Please try again later.',
      errorCode: 'MARATHON_SIGNIN_FAILED',
    });
  }
};

/**
 * @desc   Sign out of Mini-Marathon 2027 session without affecting Chinmaya Mission session
 * @route  POST /api/marathon/auth/logout
 * @access Public / Optional Marathon Auth
 */
export const logoutMarathonUser = async (req, res) => {
  try {
    if (req.marathonUser?._id) {
      await MarathonUser.updateOne(
        { _id: req.marathonUser._id },
        { $inc: { token_version: 1 } }
      );
    }

    clearMarathonSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Signed out from Mini-Marathon portal successfully.',
    });
  } catch (err) {
    console.error('[Marathon Logout Error]:', err.message);
    clearMarathonSessionCookie(res);
    return res.status(200).json({
      success: true,
      message: 'Signed out from Mini-Marathon portal successfully.',
    });
  }
};

/**
 * @desc   Get currently authenticated Mini-Marathon user profile
 * @route  GET /api/marathon/auth/me
 * @access Private (Marathon User)
 */
export const getMarathonMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.marathonUser.toSafeObject(),
  });
};

/**
 * @desc   Update authenticated Mini-Marathon user profile
 * @route  PUT /api/marathon/auth/profile
 * @access Private (Marathon User)
 */
export const updateMarathonProfile = async (req, res) => {
  try {
    const user = await MarathonUser.findById(req.marathonUser._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Marathon user account not found.',
      });
    }

    const { fullName, full_name, email, phone, dob, dateOfBirth, profession } = req.body || {};

    if (fullName !== undefined || full_name !== undefined) {
      const cleanName = sanitizePlainString(fullName ?? full_name);
      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full Name must be at least 2 characters.',
        });
      }
      user.full_name = cleanName;
    }

    if (email !== undefined) {
      const normalizedEmail = normalizeEmail(email);
      if (!isValidEmail(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address.',
        });
      }
      const existing = await MarathonUser.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'This email address is already registered to another Mini-Marathon account.',
        });
      }
      user.email = normalizedEmail;
    }

    if (phone !== undefined) {
      const cleanPhone = normalizePhone(phone);
      if (!isValidIndianPhone(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.',
        });
      }
      const existingPhone = await MarathonUser.findOne({
        phone: cleanPhone,
        _id: { $ne: user._id },
      }).lean();
      if (existingPhone) {
        return res.status(409).json({
          success: false,
          message: 'This mobile number is already registered to another Mini-Marathon account.',
        });
      }
      user.phone = cleanPhone;
    }

    if (dob !== undefined || dateOfBirth !== undefined) {
      const rawDobInput = dob !== undefined ? dob : dateOfBirth;
      const dobInfo = parseOptionalDobAndAge(rawDobInput, user.age);
      if (rawDobInput === '' || rawDobInput === null) {
        user.dob = null;
        user.dateOfBirth = null;
      } else if (dobInfo.dob) {
        user.dob = dobInfo.dob;
        user.dateOfBirth = dobInfo.dateOfBirth;
        if (dobInfo.age !== null) user.age = dobInfo.age;
      }
    }

    if (profession !== undefined) {
      user.profession = sanitizePlainString(profession);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Mini-Marathon profile updated successfully!',
      data: user.toSafeObject(),
    });
  } catch (err) {
    if (err?.code === 11000) {
      const isPhoneDup = Boolean(err?.keyPattern?.phone);
      return res.status(409).json({
        success: false,
        message: isPhoneDup
          ? 'This mobile number is already registered to another Mini-Marathon account.'
          : 'This email address is already registered to another Mini-Marathon account.',
      });
    }
    console.error('[Marathon Update Profile Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile. Please try again.',
    });
  }
};

/**
 * @desc   Change password for authenticated Mini-Marathon user
 * @route  PUT /api/marathon/auth/change-password
 * @access Private (Marathon User)
 */
export const changeMarathonPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body || {};

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is required.',
      });
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return res.status(400).json({
        success: false,
        message: strength.message,
      });
    }

    if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirmation do not match.',
      });
    }

    const user = await MarathonUser.findById(req.marathonUser._id).select('+password_hash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found.',
      });
    }

    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password_hash = newPassword;
    user.token_version = (user.token_version || 0) + 1;
    await user.save();

    const freshToken = signMarathonToken(user);
    setMarathonSessionCookie(res, freshToken);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully!',
      token: freshToken,
    });
  } catch (err) {
    console.error('[Marathon Change Password Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update password right now.',
    });
  }
};
