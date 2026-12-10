import MarathonRegistration from '../models/MarathonRegistration.js';
import Registration from '../models/Registration.js';
import ContactMessage from '../models/ContactMessage.js';
import { normalizeEmail, normalizePhone } from '../utils/validationUtils.js';

const buildMarathonRegistrationFilter = (marathonUser) => {
  const orConditions = [{ marathonUserId: marathonUser._id }, { userId: marathonUser._id }];
  const cleanEmail = normalizeEmail(marathonUser.email);
  const cleanPhone = normalizePhone(marathonUser.phone);

  if (cleanEmail) {
    orConditions.push({ email: cleanEmail });
  }
  if (cleanPhone) {
    orConditions.push({ contactNumber: cleanPhone });
  }
  return { $or: orConditions };
};

const fetchCombinedUserRegistrations = async (marathonUser) => {
  const filter = buildMarathonRegistrationFilter(marathonUser);
  const cleanEmail = normalizeEmail(marathonUser.email);
  const cleanPhone = normalizePhone(marathonUser.phone);

  const legacyConditions = [];
  if (cleanEmail) legacyConditions.push({ email: cleanEmail });
  if (cleanPhone) legacyConditions.push({ contactNumber: cleanPhone });

  const [newRegs, legacyRegs] = await Promise.all([
    MarathonRegistration.find(filter).sort({ createdAt: -1 }).lean(),
    legacyConditions.length > 0
      ? Registration.find({ $or: legacyConditions }).sort({ createdAt: -1 }).lean()
      : Promise.resolve([]),
  ]);

  const seenIds = new Set();
  const combined = [];

  for (const reg of [...newRegs, ...legacyRegs]) {
    if (!reg?.registrationId || seenIds.has(reg.registrationId)) continue;
    seenIds.add(reg.registrationId);
    combined.push(reg);
  }

  combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return combined;
};

/**
 * @desc   Get Mini-Marathon registrations for the logged-in Marathon user
 * @route  GET /api/marathon/users/registrations
 * @access Private (Marathon User)
 */
export const getMarathonUserRegistrations = async (req, res) => {
  try {
    const registrations = await fetchCombinedUserRegistrations(req.marathonUser);
    return res.status(200).json({
      success: true,
      data: registrations,
    });
  } catch (err) {
    console.error('[Marathon User Registrations Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your Mini-Marathon registrations.',
    });
  }
};

/**
 * @desc   Get Mini-Marathon activity history (registrations + questions) for the logged-in Marathon user
 * @route  GET /api/marathon/users/activities
 * @access Private (Marathon User)
 */
export const getMarathonUserActivities = async (req, res) => {
  try {
    const user = req.marathonUser;
    const cleanEmail = normalizeEmail(user.email);
    const cleanPhone = normalizePhone(user.phone);

    const contactFilter = {
      $or: [
        { userId: user._id },
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ...(cleanPhone ? [{ phone: cleanPhone }] : []),
      ],
    };

    const [marathonRegistrations, contactMessages] = await Promise.all([
      fetchCombinedUserRegistrations(user),
      ContactMessage.find(contactFilter).sort({ createdAt: -1 }).lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        marathonRegistrations,
        communityServices: [],
        volunteers: [],
        contactMessages,
        sevaBookings: [],
      },
    });
  } catch (err) {
    console.error('[Marathon User Activities Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your activity history.',
    });
  }
};

/**
 * @desc   Get FAQ/contact messages submitted by the logged-in Marathon user
 * @route  GET /api/marathon/users/connections
 * @access Private (Marathon User)
 */
export const getMarathonUserConnections = async (req, res) => {
  try {
    const user = req.marathonUser;
    const cleanEmail = normalizeEmail(user.email);
    const cleanPhone = normalizePhone(user.phone);

    const messages = await ContactMessage.find({
      $or: [
        { userId: user._id },
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ...(cleanPhone ? [{ phone: cleanPhone }] : []),
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (err) {
    console.error('[Marathon User Connections Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your contact messages.',
    });
  }
};
