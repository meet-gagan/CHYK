import mongoose from 'mongoose';
import SevaBooking from '../models/SevaBooking.js';
import User from '../models/User.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isPassAvailable = (booking) =>
  Boolean(booking && (booking.status === 'CONFIRMED' || booking.status === 'COMPLETED'));

const sanitizePhone = (rawPhone) => {
  if (!rawPhone) return '';
  let clean = String(rawPhone).replace(/\D/g, '');
  if (clean.startsWith('91') && clean.length > 10) {
    clean = clean.slice(2);
  }
  return clean.slice(-10);
};

const generateFallbackRefId = (prefix = 'SMT') => {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${t.slice(-5)}-${r}`;
};

export const submitSevaBooking = async (req, res) => {
  try {
    const {
      refId,
      bookingId,
      bookingType = 'SEVA_BOOKING',
      templeName,
      sevaName,
      pujaName,
      serviceCategory,
      pujaType,
      amount,
      name,
      devoteeName,
      gotra,
      gotram,
      nakshetra,
      nakshatra,
      phone,
      phoneNumber,
      email,
      date,
      dob,
      address,
      panNumber,
      utrId,
      screenshotName,
      screenshot,
    } = req.body;

    const finalDevoteeName = (devoteeName || name || '').trim();
    if (!finalDevoteeName) {
      return res.status(400).json({
        success: false,
        message: 'Devotee / Donor name is required.',
      });
    }

    const rawPhone = phone || phoneNumber || '';
    const cleanPhone = sanitizePhone(rawPhone);
    if (!cleanPhone || cleanPhone.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit mobile number.',
      });
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid contribution / seva amount.',
      });
    }

    const finalSevaName = (sevaName || pujaName || 'General Seva').trim();
    const finalUtrId = (utrId || '').trim() || `WA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    if (!finalUtrId.startsWith('WA-')) {
      const existingUtr = await SevaBooking.findOne({ utrId: finalUtrId });
      if (existingUtr) {
        return res.status(409).json({
          success: false,
          message: 'A submission with this UTR Transaction ID already exists. If this is an error, please contact the temple administration.',
          data: existingUtr,
        });
      }
    }

    const fifteenSecondsAgo = new Date(Date.now() - 15 * 1000);
    const recentDuplicate = await SevaBooking.findOne({
      phone: cleanPhone,
      sevaName: finalSevaName,
      amount: numericAmount,
      createdAt: { $gte: fifteenSecondsAgo },
    });
    if (recentDuplicate) {
      return res.status(200).json({
        success: true,
        message: 'Booking details recorded successfully.',
        data: recentDuplicate,
      });
    }

    const prefix = bookingType === 'DEVOTEE_CONTRIBUTION' ? 'CMS' : (templeName?.includes('Sanjeevaraya') ? 'CST' : 'SMT');
    const finalBookingId = (bookingId || refId || generateFallbackRefId(prefix)).toUpperCase().trim();

    let linkedUserId = req.user?._id || (req.body.userId ? req.body.userId : null);
    if (!linkedUserId && cleanPhone) {
      try {
        const matchedUser = await User.findOne({ phone: cleanPhone });
        if (matchedUser) linkedUserId = matchedUser._id;
      } catch {}
    }

    const booking = new SevaBooking({
      bookingId: finalBookingId,
      bookingType: bookingType === 'DEVOTEE_CONTRIBUTION' ? 'DEVOTEE_CONTRIBUTION' : 'SEVA_BOOKING',
      templeName: (templeName || 'Chinmaya Sanjeevaraya Temple').trim(),
      sevaName: finalSevaName,
      serviceCategory: (serviceCategory || '').trim(),
      pujaType: (pujaType || 'general').trim(),
      amount: numericAmount,
      devoteeName: finalDevoteeName,
      gotram: (gotram || gotra || '').trim(),
      nakshatra: (nakshatra || nakshetra || '').trim(),
      phone: cleanPhone,
      email: (email || '').trim().toLowerCase(),
      date: (date || dob || new Date().toISOString().split('T')[0]).trim(),
      address: (address || '').trim(),
      panNumber: (panNumber || '').trim().toUpperCase(),
      utrId: finalUtrId,
      screenshotName: (screenshotName || screenshot || '').trim(),
      status: 'Payment Proof Submitted (Verification Pending)',
      userId: linkedUserId,
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Payment proof submitted successfully! Verification is pending.',
      data: booking,
    });
  } catch (err) {
    console.error('[SevaBooking Error]:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to submit seva booking. Please try again.',
    });
  }
};

export const getSevaBookingByRefId = async (req, res) => {
  try {
    const { refId } = req.params;
    const cleanId = (refId || '').trim().toUpperCase();

    const booking = await SevaBooking.findOne({ bookingId: cleanId });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No seva booking or donation receipt found with this Reference ID.',
      });
    }

    if (!isPassAvailable(booking)) {
      return res.status(403).json({
        success: false,
        message: 'This booking is awaiting admin confirmation. Pass is not yet issued.',
        data: {
          bookingId: booking.bookingId,
          status: booking.status,
          passAvailable: false,
        },
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMySevaBookings = async (req, res) => {
  try {
    const orClauses = [{ userId: req.user._id }];
    if (req.user.phone) {
      orClauses.push({ phone: req.user.phone });
    }

    const bookings = await SevaBooking.find({ $or: orClauses }).sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMySevaBookingPass = async (req, res) => {
  try {
    const { id } = req.params;
    const trimmedId = (id || '').trim();

    let booking = null;
    if (mongoose.Types.ObjectId.isValid(trimmedId)) {
      booking = await SevaBooking.findById(trimmedId);
    }
    if (!booking && trimmedId) {
      booking = await SevaBooking.findOne({ bookingId: trimmedId.toUpperCase() });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const ownsByUserId =
      booking.userId && req.user?._id && booking.userId.toString() === req.user._id.toString();
    const ownsByPhone = req.user?.phone && booking.phone === req.user.phone;

    if (!ownsByUserId && !ownsByPhone && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this pass.',
      });
    }

    if (!isPassAvailable(booking)) {
      return res.status(403).json({
        success: false,
        message: 'Your pass will be visible and downloadable once confirmed by the admin.',
        data: {
          bookingId: booking.bookingId,
          status: booking.status,
          passAvailable: false,
        },
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getSevaBookingsAdmin = async (req, res) => {
  try {
    const { search = '', status = 'ALL', bookingType = 'ALL', temple = 'ALL', page = 1, limit = 50 } = req.query;

    const andClauses = [];

    if (status && status !== 'ALL') {
      andClauses.push({ status });
    }

    if (bookingType && bookingType !== 'ALL') {
      andClauses.push({ bookingType });
    }

    if (temple && temple !== 'ALL') {
      if (temple === 'SANJEEVARAYA' || /Sanjeevaraya/i.test(temple)) {
        andClauses.push({ templeName: { $regex: /Sanjeevaraya/i } });
      } else if (temple === 'SHANTAMALLESHWARA' || /Shantamalleshwara|Shantha|Malleshwara/i.test(temple)) {
        andClauses.push({ templeName: { $regex: /Shantamalleshwara|Shantha|Malleshwara/i } });
      } else if (temple === 'SUPPORT_OUR_MISSION' || temple === 'DEVOTEE_CONTRIBUTION' || /Support/i.test(temple)) {
        andClauses.push({
          $or: [
            { bookingType: 'DEVOTEE_CONTRIBUTION' },
            { templeName: { $regex: /Chinmaya Mission|Support/i } },
          ],
        });
      } else {
        andClauses.push({ templeName: temple });
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      andClauses.push({
        $or: [
          { bookingId: regex },
          { devoteeName: regex },
          { phone: regex },
          { utrId: regex },
          { sevaName: regex },
          { templeName: regex },
        ],
      });
    }

    const query = andClauses.length > 0 ? { $and: andClauses } : {};

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 50);
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total, totalAmountAgg] = await Promise.all([
      SevaBooking.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      SevaBooking.countDocuments(query),
      SevaBooking.aggregate([
        { $match: query },
        { $group: { _id: null, totalAmount: { $sum: '$amount' } } },
      ]),
    ]);

    const totalAmount = totalAmountAgg.length > 0 ? totalAmountAgg[0].totalAmount : 0;

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          totalCount: total,
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
        stats: {
          totalRecords: total,
          totalAmount,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateSevaBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      'Payment Proof Submitted (Verification Pending)',
      'CONFIRMED',
      'COMPLETED',
      'CANCELLED',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status provided.',
      });
    }

    const existing = await SevaBooking.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    existing.status = status;
    if (status === 'CONFIRMED' || status === 'COMPLETED') {
      if (!existing.confirmedAt) {
        existing.confirmedAt = new Date();
      }
      if (!existing.confirmedBy && req.user?._id) {
        existing.confirmedBy = req.user._id;
      }
    } else {
      existing.confirmedAt = null;
      existing.confirmedBy = null;
    }

    const updated = await existing.save();

    res.json({
      success: true,
      message: `Status updated to ${status} successfully.`,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteSevaBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await SevaBooking.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    res.json({
      success: true,
      message: 'Booking record deleted successfully.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const bulkDeleteSevaBookings = async (req, res) => {
  try {
    const { bookingIds } = req.body;
    if (!Array.isArray(bookingIds) || bookingIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of booking IDs to delete.' });
    }

    const result = await SevaBooking.deleteMany({ _id: { $in: bookingIds } });

    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} booking record(s) from database.`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
