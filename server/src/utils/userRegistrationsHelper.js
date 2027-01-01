import MarathonRegistration from '../models/MarathonRegistration.js';
import Registration from '../models/Registration.js';
import { normalizeEmail, normalizePhone } from './validationUtils.js';

const buildPhoneVariants = (rawPhone) => {
  const cleanPhone = normalizePhone(rawPhone);
  if (!cleanPhone) return [];
  return Array.from(new Set([cleanPhone, `+91${cleanPhone}`, `91${cleanPhone}`]));
};

export const buildUserRegistrationFilter = (actor, { includeMarathonUserId = false } = {}) => {
  const orConditions = [{ userId: actor._id }, { registeredBy: actor._id }];
  if (includeMarathonUserId) {
    orConditions.unshift({ marathonUserId: actor._id });
  }

  const cleanEmail = normalizeEmail(actor.email);
  if (cleanEmail) {
    orConditions.push({ email: cleanEmail });
  }

  const phoneVariants = buildPhoneVariants(actor.phone);
  if (phoneVariants.length === 1) {
    orConditions.push({ contactNumber: phoneVariants[0] });
  } else if (phoneVariants.length > 1) {
    orConditions.push({ contactNumber: { $in: phoneVariants } });
  }

  return { $or: orConditions };
};

export const fetchCombinedUserRegistrations = async (actor, { isMarathonUser = false } = {}) => {
  if (!actor?._id) return [];

  const marathonFilter = buildUserRegistrationFilter(actor, {
    includeMarathonUserId: isMarathonUser,
  });

  const legacyConditions = [];
  if (!isMarathonUser) {
    legacyConditions.push({ userId: actor._id }, { registeredBy: actor._id });
  }
  const cleanEmail = normalizeEmail(actor.email);
  if (cleanEmail) {
    legacyConditions.push({ email: cleanEmail });
  }
  const phoneVariants = buildPhoneVariants(actor.phone);
  if (phoneVariants.length === 1) {
    legacyConditions.push({ contactNumber: phoneVariants[0] });
  } else if (phoneVariants.length > 1) {
    legacyConditions.push({ contactNumber: { $in: phoneVariants } });
  }

  const [newRegs, legacyRegs] = await Promise.all([
    MarathonRegistration.find(marathonFilter).sort({ createdAt: -1 }).lean(),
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

export const formatRegistrationCategory = (registrationType) =>
  registrationType === 'school_college' || registrationType === 'SCHOOL_COLLEGE'
    ? 'Student Drive'
    : 'Individual Run';

export const mapRegistrationsToActivities = (registrations, titlePrefix = 'Mini-Marathon Registration') =>
  registrations.map((r) => ({
    id: r._id || r.registrationId,
    activityType: 'EVENT_REGISTRATION',
    title: `${titlePrefix} — ${r.fullName}`,
    referenceNumber: r.registrationId,
    date: r.createdAt,
    status: r.status || 'CONFIRMED',
    badgeText: (r.status || 'CONFIRMED') === 'CONFIRMED' ? 'Confirmed Pass' : r.status,
    details: {
      participantName: r.fullName,
      institution: r.institutionName,
      category: formatRegistrationCategory(r.registrationType),
      standard: r.standard,
      contactNumber: r.contactNumber,
    },
    registrationRecord: r,
  }));

export const mapContactMessagesToActivities = (contactMessages) =>
  contactMessages.map((c) => ({
    id: c._id,
    activityType: 'CONNECTION_REQUEST',
    title: `Inquiry: ${c.category || c.subject || 'General Message'}`,
    referenceNumber: `INQ-${c._id.toString().slice(-6).toUpperCase()}`,
    date: c.createdAt,
    status: c.status,
    badgeText: c.status === 'NEW' ? 'Submitted' : c.status === 'READ' ? 'Under Review' : 'Responded',
    details: {
      category: c.category,
      subject: c.subject,
      message: c.message,
    },
  }));
