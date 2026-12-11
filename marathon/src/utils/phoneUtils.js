/**
 * Helpers for 10-digit Indian phone number formatting (no duplicate country codes).
 */

export const getCleanPhoneNumber = (val) => {
  if (!val) return '';
  let digits = val.toString().replace(/\D/g, '');
  // Strip leading 91 country code if the input includes more than 10 digits
  if (digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
};

export const formatPhoneInput = (val) => {
  const digits = getCleanPhoneNumber(val);
  if (!digits) return '';
  return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
};
