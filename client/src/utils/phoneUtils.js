/**
 * Utility functions for 10-digit Indian phone number formatting.
 * Formats ONLY the 10 local digits cleanly without duplicate country codes.
 */

export const getCleanPhoneNumber = (val) => {
  if (!val) return '';
  let digits = val.toString().replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
};

export const formatPhoneInput = (val) => {
  const digits = getCleanPhoneNumber(val);
  if (!digits) return '';

  // Format as XXXXX XXXXX (e.g. 98765 43210)
  if (digits.length > 5) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return digits;
};
