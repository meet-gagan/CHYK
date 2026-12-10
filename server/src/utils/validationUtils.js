const LOCAL_PART_RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_RE = /^[a-z]{2,63}$/;

export const sanitizePlainString = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim();
};

export const normalizeEmail = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().toLowerCase();
};

export const isValidEmail = (value) => {
  const email = normalizeEmail(value);
  if (!email || email.length > 254 || email.includes('$') || /\s/.test(email)) {
    return false;
  }

  const atIndex = email.indexOf('@');
  if (atIndex <= 0 || atIndex !== email.lastIndexOf('@')) {
    return false;
  }

  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  if (
    localPart.length > 64 ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    localPart.includes('..') ||
    !LOCAL_PART_RE.test(localPart)
  ) {
    return false;
  }

  if (domain.length > 253 || domain.includes('..') || !domain.includes('.')) {
    return false;
  }

  const labels = domain.split('.');
  const tld = labels[labels.length - 1];
  if (!TLD_RE.test(tld)) {
    return false;
  }

  return labels.every((label) => DOMAIN_LABEL_RE.test(label));
};

export const normalizePhone = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  let digits = String(value).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
};

export const isValidIndianPhone = (value) => {
  const clean = normalizePhone(value);
  return /^[6-9]\d{9}$/.test(clean);
};

export const validatePasswordStrength = (password) => {
  if (typeof password !== 'string') {
    return { valid: false, message: 'Password is required.' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, message: 'Password cannot exceed 128 characters.' };
  }
  return { valid: true };
};
