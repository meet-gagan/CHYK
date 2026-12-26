import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, KeyRound, Eye, EyeOff, AlertTriangle, ArrowRight } from 'lucide-react';
import { getDefaultSubAdminPath, hasSubAdminPermission } from '../utils/subAdminPermissions';

export const SubAdminLoginPage = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(undefined);
  const { loginSubAdmin, isSubAdminAuthenticated, subAdminUser, loading } = useAuth();
  const navigate = useNavigate();

  const rawRedirect = searchParams.get('redirect') || '';
  const hasAccessDenied = searchParams.get('error') === 'access_denied';
  const displayError =
    error !== undefined
      ? error
      : hasAccessDenied
        ? 'Please sign in with your Sub-Admin credentials to continue.'
        : null;

  const resolveDestination = (userObj) => {
    const perms = userObj?.permissions || [];
    const defaultPath = getDefaultSubAdminPath(perms);
    if (rawRedirect.startsWith('/subadmin') && !rawRedirect.startsWith('/subadmin/login')) {
      const segment = rawRedirect.split('?')[0].replace(/^\/subadmin\/?/, '');
      if (!segment) return defaultPath;
      const permBySegment = {
        bookings: 'bookings',
        registrations: 'registrations',
        gallery: 'gallery',
        'story-board': 'story_board',
        storyboard: 'story_board',
        'lets-connect': 'lets_connect',
        'committee-members': 'committee_members',
        committee: 'committee_members',
      }[segment];
      if (!permBySegment || hasSubAdminPermission(userObj, permBySegment)) {
        return rawRedirect;
      }
    }
    return defaultPath;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const res = await loginSubAdmin(email.trim(), password);
    if (res.success) {
      navigate(resolveDestination(res.user), { replace: true });
    } else {
      setError(res.message || 'Access denied: Invalid sub-admin credentials.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8 px-4 bg-[var(--bg-dark-section)]">
      <div className="bg-[var(--bg-secondary)] border-2 border-[var(--cyan)]/40 p-8 sm:p-10 rounded-3xl max-w-md w-full shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[var(--cyan)] text-white flex items-center justify-center mx-auto shadow-lg shadow-[var(--cyan)]/30">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span className="px-3 py-1 rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)] font-extrabold text-[10px] tracking-widest uppercase">
            ROLE-BASED ACCESS PORTAL
          </span>
          <h2 className="text-2xl font-black font-heading text-[var(--text-primary)]">
            SUB-ADMIN LOGIN
          </h2>
          <p className="text-xs text-[var(--text-muted)] font-semibold">
            Chinmaya Mission, Adoni — Delegated Operations Panel
          </p>
        </div>

        {isSubAdminAuthenticated && subAdminUser && (
          <div className="p-3.5 rounded-2xl bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-[var(--text-primary)] truncate">
                Active: {subAdminUser.email}
              </p>
              <p className="text-[10px] text-[var(--text-muted)]">
                Sign in below to switch account or continue.
              </p>
            </div>
            <Link
              to={getDefaultSubAdminPath(subAdminUser.permissions)}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--cyan)] text-white font-bold text-[11px] text-decoration-none"
            >
              <span>Open Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {displayError && (
          <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-500 text-xs font-bold text-center flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
              Sub-Admin Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-[var(--cyan)] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="subadmin@chinmayamission.org"
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-[var(--orange)] absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--cyan)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-4 text-sm bg-gradient-to-r from-[var(--cyan)] to-blue-600 text-white shadow-2xl"
          >
            <KeyRound className="w-4 h-4" />
            <span>{loading ? 'VERIFYING ACCESS...' : 'SIGN IN AS SUB-ADMIN'}</span>
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 text-xs">
          <Link to="/" className="font-bold text-[var(--text-muted)] hover:text-[var(--orange)] text-decoration-none">
            ← Public Website
          </Link>
          <Link to="/admin/login" className="font-bold text-[var(--cyan)] hover:underline text-decoration-none">
            Super Admin Login →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SubAdminLoginPage;
