export const formatWhatsAppPhone = (rawPhone) => {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';

  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length >= 10) {
    return digits;
  }
  return '';
};

export const formatEntryPassData = (registration, eventConfig = null) => {
  const fullName = (registration?.fullName || 'Participant').trim();
  const registrationId = registration?.registrationId || 'N/A';

  const isSchoolCollege =
    registration?.registrationType === 'school_college' ||
    registration?.registrationType === 'SCHOOL_COLLEGE' ||
    String(registrationId).includes('SC');

  const institutionName = (registration?.institutionName || '').trim();
  const institutionType = (registration?.institutionType || '').trim();

  let institutionDisplay = 'INDIVIDUAL';
  if (institutionName && institutionName !== 'N/A' && institutionName !== 'Other') {
    institutionDisplay =
      institutionType && institutionType !== 'OTHER'
        ? `${institutionName} / ${institutionType}`
        : institutionName;
  } else if (registration?.isStudent || isSchoolCollege) {
    institutionDisplay = 'STUDENT';
  }

  const parsedDate = eventConfig?.eventDate ? new Date(eventConfig.eventDate) : null;
  const hasValidDate = Boolean(parsedDate && !Number.isNaN(parsedDate.getTime()));

  const displayDateWithYear = hasValidDate
    ? parsedDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Sunday, 31 January 2027';

  const displayLocation = eventConfig?.venue || 'Chinmaya Mission, Adoni';

  return {
    fullName,
    registrationId,
    institutionDisplay,
    displayDateWithYear,
    displayLocation,
  };
};

export const buildWhatsAppPassMessage = (registration, eventConfig = null) => {
  if (!registration) return '';

  const {
    fullName,
    registrationId,
    institutionDisplay,
    displayDateWithYear,
    displayLocation,
  } = formatEntryPassData(registration, eventConfig);

  return `Hari Om ${fullName} ji!

Greetings from *Chinmaya Yuva Kendra, Adoni*.

Your registration for the *Anti-Drug Movement Mini-Marathon Run 2027* is confirmed! Here is your official Entry Pass:

*Registration ID:* ${registrationId}
*Participant:* ${fullName}
*Institution / Type:* ${institutionDisplay}
*Date:* ${displayDateWithYear} (6:00 AM)
*Venue:* ${displayLocation}

Please see your pass in your *Profile (My Passes)* section on the marathon website and carry it for entry to the mini-marathon. See you at the run!

_Chinmaya Yuva Kendra, Adoni_`;
};

export const buildRegistrationWhatsAppUrl = (registration, eventConfig = null) => {
  if (!registration) return '';
  const waPhone = formatWhatsAppPhone(registration.contactNumber || registration.phone);
  if (!waPhone) return '';

  const message = buildWhatsAppPassMessage(registration, eventConfig);
  return `whatsapp://send?phone=${waPhone}&text=${encodeURIComponent(message)}`;
};
