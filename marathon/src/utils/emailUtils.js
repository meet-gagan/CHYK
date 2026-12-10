export const normalizeEmail = (value) => {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
};

export const isValidEmail = (value) => {
  const email = normalizeEmail(value);
  if (!email || email.length > 254 || email.includes('$') || /\s/.test(email)) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};
