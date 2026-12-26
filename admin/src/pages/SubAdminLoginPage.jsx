import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { ShieldCheck, Lock, Mail, KeyRound, Eye, EyeOff, AlertTriangle, ArrowRight } from 'lucide-react';
import { getDefaultSubAdminPath, hasSubAdminPermission } from '../utils/subAdminPermissions';

export const SubAdminLoginPage = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const { loginSubAdmin, loading, isSubAdminAuthenticated, subAdminUser } = useAdminAuth();
  const navigate = useNavigate();

  const rawRedirect = searchParams.get('redirect') || '';

  const resolveDestination = (userObj) => {
    const defaultPath = getDefaultSubAdminPath(userObj?.permissions || []);
    if (rawRedirect.startsWith('/subadmin') && !rawRedirect.startsWith('/subadmin/login')) {
      const segment = rawRedirect.split('?')[0].replace(/^\/subadmin\/?/, '');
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
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[#0B132B]">
      <div className="bg-[#1C2541]/90 backdrop-blur-xl border-2 border-[#00B4D8]/30 p-8 sm:p-10 rounded-3xl max-w-md w-full shadow-2xl space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00B4D8] to-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-[#00B4D8]/30">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <div>
            <span className="px-3 py-1 rounded-full bg-[#00B4D8]/15 text-[#00B4D8] font-extrabold text-[10px] tracking-widest uppercase">
              ROLE-BASED ACCESS PORTAL
            </span>
            <h2 className="text-2xl font-black font-heading text-white mt-1">
              SUB-ADMIN LOGIN
            </h2>
            <p className="text-xs text-[#94A3B8] font-semibold">
              Chinmaya Mission, Adoni — Delegated Access Panel
            </p>
          </div>
        </div>

        {isSubAdminAuthenticated && subAdminUser && (
          <div className="p-3.5 rounded-2xl bg-[#00B4D8]/10 border border-[#00B4D8]/30 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-white truncate">Active: {subAdminUser.email}</p>
              <p className="text-[10px] text-slate-400">
                Sign in below to switch account or continue.
              </p>
            </div>
            <Link
              to={getDefaultSubAdminPath(subAdminUser.permissions || [])}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#00B4D8] text-white font-bold text-[11px]"
            >
              <span>Open Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold text-center flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#F8FAFC] mb-1.5 uppercase tracking-wider">
              Sub-Admin Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-[#00B4D8] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="subadmin@chinmayamission.org"
                autoComplete="username"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#0B132B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00B4D8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F8FAFC] mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-[#FF7B00] absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-11 pr-11 py-3 rounded-2xl bg-[#0B132B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00B4D8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-3.5 text-sm bg-gradient-to-r from-[#00B4D8] to-blue-600 text-white shadow-xl mt-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>{loading ? 'AUTHENTICATING...' : 'SIGN IN AS SUB-ADMIN'}</span>
          </button>
        </form>

        <div className="text-center pt-2 border-t border-white/10">
          <Link to="/login" className="text-xs font-bold text-[#00B4D8] hover:underline">
            Super Administrator Login →
          </Link>
        </div>
      </div>
    </div>
  );
};
