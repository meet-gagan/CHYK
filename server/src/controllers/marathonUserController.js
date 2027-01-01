import ContactMessage from '../models/ContactMessage.js';
import EventConfig from '../models/EventConfig.js';
import { normalizeEmail, normalizePhone } from '../utils/validationUtils.js';
import {
  fetchCombinedUserRegistrations,
  mapRegistrationsToActivities,
  mapContactMessagesToActivities,
} from '../utils/userRegistrationsHelper.js';

const buildContactFilter = (user) => {
  const cleanEmail = normalizeEmail(user.email);
  const cleanPhone = normalizePhone(user.phone);
  return {
    $or: [
      { userId: user._id },
      ...(cleanEmail ? [{ email: cleanEmail }] : []),
      ...(cleanPhone ? [{ phone: cleanPhone }] : []),
    ],
  };
};

export const getMarathonUserRegistrations = async (req, res) => {
  try {
    const registrations = await fetchCombinedUserRegistrations(req.marathonUser, {
      isMarathonUser: true,
    });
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

export const getMarathonUserActivities = async (req, res) => {
  try {
    const user = req.marathonUser;
    const contactFilter = buildContactFilter(user);

    const [marathonRegistrations, contactMessages, eventConfig] = await Promise.all([
      fetchCombinedUserRegistrations(user, { isMarathonUser: true }),
      ContactMessage.find(contactFilter).sort({ createdAt: -1 }).lean(),
      EventConfig.findOne()
        .select('programName slogan venue location eventDate eventTime registrationOpen')
        .lean(),
    ]);

    const activities = [
      ...mapRegistrationsToActivities(marathonRegistrations, 'Mini-Marathon Registration'),
      ...mapContactMessagesToActivities(contactMessages),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalRegistrations: marathonRegistrations.length,
          confirmedPasses: marathonRegistrations.filter(
            (r) => (r.status || 'CONFIRMED') === 'CONFIRMED'
          ).length,
          connectionInquiries: contactMessages.length,
        },
        activities,
        registrations: marathonRegistrations,
        marathonRegistrations,
        communityServices: [],
        volunteers: [],
        contactMessages,
        sevaBookings: [],
        eventConfig: eventConfig || null,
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

export const getMarathonUserConnections = async (req, res) => {
  try {
    const messages = await ContactMessage.find(buildContactFilter(req.marathonUser))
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
