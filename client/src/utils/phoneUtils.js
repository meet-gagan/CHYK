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

  if (digits.length > 5) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return digits;
};
