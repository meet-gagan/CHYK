import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatPhoneInput, getCleanPhoneNumber } from '../../utils/phoneUtils';
import { normalizeEmail, isValidEmail } from '../../utils/emailUtils';
import { calculateAgeFromDob } from '../../utils/dateUtils';
import {
  X,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const DEFAULT_PREFILL = {};

export const RegistrationAuthModal = ({
  isOpen,
  onClose,
  initialMode = 'signup',
  prefill = DEFAULT_PREFILL,
  onAuthSuccess,
  pendingAction = 'REGISTER_NOW', // 'REGISTER_NOW' | 'INDIVIDUAL' | 'BULK'
  redirectUrl = '/register',
}) => {
  const navigate = useNavigate();
  const { login, signup } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'signup' | 'login'

  const [signupForm, setSignupForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    profession: '',
    password: '',
    confirmPassword: '',
  });

  const [loginForm, setLoginForm] = useState({
    phone: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const handleClose = useCallback(
    (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (typeof onClose === 'function') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        handleClose(e);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, handleClose]);

  const prefillPhone = prefill?.phone || '';
  const prefillEmail = prefill?.email || '';
  const prefillFullName = prefill?.fullName || '';
  const prefillDob = prefill?.dob || '';
  const prefillProfession = prefill?.profession || '';

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setValidationErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);

      const formattedPhone = prefillPhone ? formatPhoneInput(prefillPhone) : '';
      setSignupForm({
        fullName: prefillFullName,
        email: prefillEmail,
        phone: formattedPhone,
        dob: prefillDob,
        profession: prefillProfession,
        password: '',
        confirmPassword: '',
      });
      setLoginForm({
        phone: formattedPhone,
        password: '',
      });
    }
  }, [isOpen, initialMode, prefillPhone, prefillEmail, prefillFullName, prefillDob, prefillProfession]);

  if (!isOpen) return null;

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      setSignupForm((prev) => ({ ...prev, phone: formatPhoneInput(value) }));
    } else {
      setSignupForm((prev) => ({ ...prev, [name]: value }));
    }
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      setLoginForm((prev) => ({ ...prev, phone: formatPhoneInput(value) }));
    } else {
      setLoginForm((prev) => ({ ...prev, [name]: value }));
    }
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const validateSignup = () => {
    const errs = {};
    if (!signupForm.fullName.trim()) {
      errs.fullName = 'Full Name is required';
    }

    const cleanEmail = normalizeEmail(signupForm.email);
    if (!isValidEmail(cleanEmail)) {
      errs.email = 'Please enter a valid Email Address';
    }

    const cleanPhone = getCleanPhoneNumber(signupForm.phone);
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      errs.phone = 'Valid 10-digit Indian phone number required (starting with 6-9)';
    }

    if (!signupForm.password || signupForm.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long';
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateLogin = () => {
    const errs = {};
    const cleanPhone = getCleanPhoneNumber(loginForm.phone);
    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      errs.phone = 'Valid 10-digit Indian phone number required (starting with 6-9)';
    }

    if (!loginForm.password) {
      errs.password = 'Please enter your password';
    }

    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateSignup()) return;

    setSubmitting(true);
    try {
      const cleanPhone = getCleanPhoneNumber(signupForm.phone);
      const cleanEmail = normalizeEmail(signupForm.email);
      const calcAge = signupForm.dob ? calculateAgeFromDob(signupForm.dob) : undefined;

      const res = await signup({
        fullName: signupForm.fullName.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        dob: signupForm.dob || undefined,
        dateOfBirth: signupForm.dob || undefined,
        age: calcAge !== null ? calcAge : undefined,
        profession: signupForm.profession ? signupForm.profession.trim() : undefined,
        password: signupForm.password,
        confirmPassword: signupForm.confirmPassword,
      });

      if (res.success) {
        if (onAuthSuccess) {
          await onAuthSuccess(res.user);
        } else if (redirectUrl) {
          navigate(redirectUrl);
        }
        onClose?.();
      } else {
        setError(res.message || 'Failed to create account. Please try again.');
      }
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred during signup.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateLogin()) return;

    setSubmitting(true);
    try {
      const cleanPhone = getCleanPhoneNumber(loginForm.phone);
      const res = await login({
        phone: cleanPhone,
        password: loginForm.password,
      });

      if (res.success) {
        if (onAuthSuccess) {
          await onAuthSuccess(res.user);
        } else if (redirectUrl) {
          navigate(redirectUrl);
        }
        onClose?.();
      } else {
        setError(res.message || 'Invalid mobile number or password.');
      }
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred during login.');
    } finally {
      setSubmitting(false);
    }
  };

  const isPhoneAlreadyRegistered =
    error &&
    (error.toLowerCase().includes('already exists') ||
      error.toLowerCase().includes('already registered'));

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose(e);
        }
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in overflow-y-auto cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md my-8 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[28px] sm:rounded-[32px] p-5 sm:p-7 shadow-2xl overflow-hidden cursor-default"
      >
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-[var(--orange)]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[var(--cyan)]/15 rounded-full blur-3xl pointer-events-none" />

        <button
          type="button"
          onClick={handleClose}
          disabled={submitting}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-[var(--bg-tertiary)] hover:bg-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all cursor-pointer disabled:opacity-50 active:scale-90 touch-manipulation flex items-center justify-center border border-[var(--border-color)]/50 shadow-sm"
        >
          <X className="w-4 h-4 pointer-events-none" />
        </button>

        <div className="text-center space-y-1.5 mb-5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-[var(--orange)]/15 text-[var(--orange)] border border-[var(--orange)]/30">
            <Sparkles className="w-3 h-3" />
            <span>Anti-Drug Movement <span className="whitespace-nowrap inline-block">Mini&#8209;Marathon</span> 2027</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black font-heading text-[var(--text-primary)] tracking-tight">
            {mode === 'signup' ? 'Create Account & Register' : 'Sign In & Register'}
          </h3>

          <p className="text-xs text-[var(--text-muted)] font-medium max-w-xs mx-auto">
            {pendingAction === 'BULK'
              ? 'Sign in or create an account to finalize your School/College batch registration'
              : mode === 'signup'
              ? <>New participant? Create your account in 30 seconds to proceed with <span className="whitespace-nowrap inline-block">mini&#8209;marathon</span> registration.</>
              : 'Already have a Mini-Marathon account? Sign in with your mobile number and password to register.'}
          </p>
        </div>

        <div className="flex items-center p-1 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setValidationErrors({});
            }}
            className={`w-1/2 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signup'
                ? 'bg-[var(--orange)] text-white shadow-md'
                : 'text-[var(--text-primary)] hover:text-[var(--orange)]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>New User (Sign Up)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setValidationErrors({});
            }}
            className={`w-1/2 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-[var(--orange)] text-white shadow-md'
                : 'text-[var(--text-primary)] hover:text-[var(--orange)]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Existing User (Login)</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-500 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
              {isPhoneAlreadyRegistered && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setLoginForm((prev) => ({
                      ...prev,
                      phone: signupForm.phone || prev.phone,
                    }));
                    setError('');
                  }}
                  className="mt-1 block font-bold underline hover:text-red-400"
                >
                  Click here to Switch to Sign In →
                </button>
              )}
            </div>
          </div>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  value={signupForm.fullName}
                  onChange={handleSignupChange}
                  placeholder="Enter your full name"
                  className={`w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                    validationErrors.fullName ? 'border-red-500' : 'border-[var(--border-color)]'
                  }`}
                />
              </div>
              {validationErrors.fullName && (
                <p className="text-[10px] text-red-500 font-bold mt-1">
                  {validationErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={signupForm.email}
                  onChange={handleSignupChange}
                  placeholder="you@example.com"
                  className={`w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                    validationErrors.email ? 'border-red-500' : 'border-[var(--border-color)]'
                  }`}
                />
              </div>
              {validationErrors.email && (
                <p className="text-[10px] text-red-500 font-bold mt-1">
                  {validationErrors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)] font-bold text-xs">
                  +91
                </div>
                <input
                  type="tel"
                  name="phone"
                  value={signupForm.phone}
                  onChange={handleSignupChange}
                  placeholder="10-digit mobile number"
                  maxLength={11}
                  className={`w-full pl-11 pr-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                    validationErrors.phone ? 'border-red-500' : 'border-[var(--border-color)]'
                  }`}
                />
              </div>
              {validationErrors.phone && (
                <p className="text-[10px] text-red-500 font-bold mt-1">
                  {validationErrors.phone}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                  Set Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={signupForm.password}
                    onChange={handleSignupChange}
                    placeholder="Min 6 chars"
                    className={`w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                      validationErrors.password ? 'border-red-500' : 'border-[var(--border-color)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {validationErrors.password && (
                  <p className="text-[10px] text-red-500 font-bold mt-1">
                    {validationErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={signupForm.confirmPassword}
                    onChange={handleSignupChange}
                    placeholder="Re-enter password"
                    className={`w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                      validationErrors.confirmPassword ? 'border-red-500' : 'border-[var(--border-color)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {validationErrors.confirmPassword && (
                  <p className="text-[10px] text-red-500 font-bold mt-1">
                    {validationErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full justify-center py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating Account & Submitting...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Create Account & Finalize Registration</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            <div className="text-center pt-1">
              <span className="text-[11px] text-[var(--text-muted)]">
                Already registered previously?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="font-bold text-[var(--orange)] hover:underline"
                >
                  Sign In instead
                </button>
              </span>
            </div>
          </form>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                Registered Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)] font-bold text-xs">
                  +91
                </div>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={loginForm.phone}
                  onChange={handleLoginChange}
                  placeholder="10-digit mobile number"
                  maxLength={11}
                  className={`w-full pl-11 pr-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                    validationErrors.phone ? 'border-red-500' : 'border-[var(--border-color)]'
                  }`}
                />
              </div>
              {validationErrors.phone && (
                <p className="text-[10px] text-red-500 font-bold mt-1">
                  {validationErrors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  placeholder="Enter your account password"
                  className={`w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--bg-tertiary)] border text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange)] transition-colors ${
                    validationErrors.password ? 'border-red-500' : 'border-[var(--border-color)]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-[10px] text-red-500 font-bold mt-1">
                  {validationErrors.password}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full justify-center py-3 text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Signing In & Submitting...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In & Finalize Registration</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            <div className="text-center pt-1">
              <span className="text-[11px] text-[var(--text-muted)]">
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className="font-bold text-[var(--orange)] hover:underline"
                >
                  Create one now
                </button>
              </span>
            </div>
          </form>
        )}

        <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-center gap-2 text-[10px] text-[var(--text-muted)]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Your data is stored securely for Chinmaya Yuva Kendra events.</span>
        </div>
      </div>
    </div>
  );
};

export default RegistrationAuthModal;

